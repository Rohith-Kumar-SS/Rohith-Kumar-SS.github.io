import {
  buffer,
  compose,
  lens,
  mat,
  program,
  spread
} from "./chunk-PSH2PN6C.js";

// rohith-portfolio-v4/node_modules/lenis/dist/lenis.mjs
var version = "1.3.32";
function clamp(min, input, max) {
  return Math.max(min, Math.min(input, max));
}
function lerp(x, y, t) {
  return (1 - t) * x + t * y;
}
function damp(x, y, lambda, deltaTime) {
  return lerp(x, y, 1 - Math.exp(-lambda * deltaTime));
}
function modulo(n, d) {
  return (n % d + d) % d;
}
var EPSILON = 0.05;
var Animate = class {
  isRunning = false;
  value = 0;
  from = 0;
  to = 0;
  currentTime = 0;
  lerp;
  duration;
  easing;
  onUpdate;
  /**
  * Advance the animation by the given delta time
  *
  * @param deltaTime - The time in seconds to advance the animation
  */
  advance(deltaTime) {
    if (!this.isRunning) return;
    let completed = false;
    if (this.duration && this.easing) {
      this.currentTime += deltaTime;
      const linearProgress = clamp(0, this.currentTime / this.duration, 1);
      completed = linearProgress >= 1;
      const easedProgress = completed ? 1 : this.easing(linearProgress);
      this.value = this.from + (this.to - this.from) * easedProgress;
    } else if (this.lerp) {
      this.value = damp(this.value, this.to, this.lerp * 60, deltaTime);
      if (Math.abs(this.to - this.value) < EPSILON) {
        this.value = this.to;
        completed = true;
      }
    } else {
      this.value = this.to;
      completed = true;
    }
    if (completed) this.stop();
    this.onUpdate?.(this.value, completed);
  }
  /** Stop the animation */
  stop() {
    this.isRunning = false;
  }
  /**
  * Set up the animation from a starting value to an ending value
  * with optional parameters for lerping, duration, easing, and onUpdate callback
  *
  * @param from - The starting value
  * @param to - The ending value
  * @param options - Options for the animation
  */
  fromTo(from, to, { lerp: lerp3, duration, easing, onStart, onUpdate }) {
    this.from = this.value = from;
    this.to = to;
    this.lerp = lerp3;
    this.duration = duration;
    this.easing = easing;
    this.currentTime = 0;
    this.isRunning = true;
    onStart?.();
    this.onUpdate = onUpdate;
  }
};
function debounce(callback, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = void 0;
      callback.apply(this, args);
    }, delay);
  };
}
var Dimensions = class {
  wrapper;
  content;
  width = 0;
  height = 0;
  scrollHeight = 0;
  scrollWidth = 0;
  debouncedResize;
  wrapperResizeObserver;
  contentResizeObserver;
  constructor(wrapper, content, { autoResize = true, debounce: debounceValue = 250 } = {}) {
    this.wrapper = wrapper;
    this.content = content;
    if (autoResize) {
      this.debouncedResize = debounce(this.resize, debounceValue);
      if (this.wrapper instanceof Window) window.addEventListener("resize", this.debouncedResize);
      else {
        this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize);
        this.wrapperResizeObserver.observe(this.wrapper);
      }
      this.contentResizeObserver = new ResizeObserver(this.debouncedResize);
      this.contentResizeObserver.observe(this.content);
    }
    this.resize();
  }
  destroy() {
    this.wrapperResizeObserver?.disconnect();
    this.contentResizeObserver?.disconnect();
    if (this.wrapper === window && this.debouncedResize) window.removeEventListener("resize", this.debouncedResize);
  }
  resize = () => {
    this.onWrapperResize();
    this.onContentResize();
  };
  onWrapperResize = () => {
    if (this.wrapper instanceof Window) {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
    } else {
      this.width = this.wrapper.clientWidth;
      this.height = this.wrapper.clientHeight;
    }
  };
  onContentResize = () => {
    if (this.wrapper instanceof Window) {
      this.scrollHeight = this.content.scrollHeight;
      this.scrollWidth = this.content.scrollWidth;
    } else {
      this.scrollHeight = this.wrapper.scrollHeight;
      this.scrollWidth = this.wrapper.scrollWidth;
    }
  };
  get limit() {
    return {
      x: this.scrollWidth - this.width,
      y: this.scrollHeight - this.height
    };
  }
};
var Emitter = class {
  events = {};
  /**
  * Emit an event with the given data
  * @param event Event name
  * @param args Data to pass to the event handlers
  */
  emit(event, ...args) {
    const callbacks = this.events[event] || [];
    for (let i = 0, length = callbacks.length; i < length; i++) callbacks[i]?.(...args);
  }
  /**
  * Add a callback to the event
  * @param event Event name
  * @param cb Callback function
  * @returns Unsubscribe function
  */
  on(event, cb) {
    if (this.events[event]) this.events[event].push(cb);
    else this.events[event] = [cb];
    return () => {
      this.events[event] = this.events[event]?.filter((i) => cb !== i);
    };
  }
  /**
  * Remove a callback from the event
  * @param event Event name
  * @param callback Callback function
  */
  off(event, callback) {
    this.events[event] = this.events[event]?.filter((i) => callback !== i);
  }
  /**
  * Remove all event listeners and clean up
  */
  destroy() {
    this.events = {};
  }
};
var LINE = 40;
var PAGE = 0.875;
var PRESSABLE_INPUTS = /* @__PURE__ */ new Set([
  "button",
  "checkbox",
  "image",
  "reset",
  "submit"
]);
function usesKey(element, key2) {
  if (!(element instanceof HTMLElement)) return false;
  if (element.matches("button, summary") || element instanceof HTMLInputElement && PRESSABLE_INPUTS.has(element.type)) return key2 === " ";
  return element.isContentEditable || element.matches("input, textarea, select, video, audio, embed, object") || element.localName.includes("-") && !element.shadowRoot;
}
function getKeyDelta({ key: key2, shiftKey }, viewport, scroll, limit) {
  if (shiftKey && key2 !== " ") return;
  const page = viewport * PAGE;
  if (key2 === "ArrowUp") return {
    deltaX: 0,
    deltaY: -40
  };
  if (key2 === "ArrowDown") return {
    deltaX: 0,
    deltaY: LINE
  };
  if (key2 === "ArrowLeft") return {
    deltaX: -40,
    deltaY: 0
  };
  if (key2 === "ArrowRight") return {
    deltaX: LINE,
    deltaY: 0
  };
  if (key2 === "PageUp") return {
    deltaX: 0,
    deltaY: -page
  };
  if (key2 === "PageDown") return {
    deltaX: 0,
    deltaY: page
  };
  if (key2 === " ") return {
    deltaX: 0,
    deltaY: shiftKey ? -page : page
  };
  if (key2 === "Home") return {
    deltaX: 0,
    deltaY: -scroll
  };
  if (key2 === "End") return {
    deltaX: 0,
    deltaY: limit - scroll
  };
}
var LINE_HEIGHT = 100 / 6;
var listenerOptions = { passive: false };
function getDeltaMultiplier(deltaMode, size) {
  if (deltaMode === 1) return LINE_HEIGHT;
  if (deltaMode === 2) return size;
  return 1;
}
var VirtualScroll = class {
  element;
  options;
  touchStart = {
    x: 0,
    y: 0
  };
  lastDelta = {
    x: 0,
    y: 0
  };
  window = {
    width: 0,
    height: 0
  };
  emitter = new Emitter();
  constructor(element, options = {
    wheelMultiplier: 1,
    touchMultiplier: 1
  }) {
    this.element = element;
    this.options = options;
    window.addEventListener("resize", this.onWindowResize);
    this.onWindowResize();
    this.element.addEventListener("wheel", this.onWheel, listenerOptions);
    this.element.addEventListener("touchstart", this.onTouchStart, listenerOptions);
    this.element.addEventListener("touchmove", this.onTouchMove, listenerOptions);
    this.element.addEventListener("touchend", this.onTouchEnd, listenerOptions);
  }
  /**
  * Add an event listener for the given event and callback
  *
  * @param event Event name
  * @param callback Callback function
  */
  on(event, callback) {
    return this.emitter.on(event, callback);
  }
  /** Remove all event listeners and clean up */
  destroy() {
    this.emitter.destroy();
    window.removeEventListener("resize", this.onWindowResize);
    this.element.removeEventListener("wheel", this.onWheel, listenerOptions);
    this.element.removeEventListener("touchstart", this.onTouchStart, listenerOptions);
    this.element.removeEventListener("touchmove", this.onTouchMove, listenerOptions);
    this.element.removeEventListener("touchend", this.onTouchEnd, listenerOptions);
  }
  /**
  * Event handler for 'touchstart' event
  *
  * @param event Touch event
  */
  onTouchStart = (event) => {
    const { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
    this.touchStart.x = clientX;
    this.touchStart.y = clientY;
    this.lastDelta = {
      x: 0,
      y: 0
    };
    this.emitter.emit("scroll", {
      deltaX: 0,
      deltaY: 0,
      event
    });
  };
  /** Event handler for 'touchmove' event */
  onTouchMove = (event) => {
    const { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
    const deltaX = -(clientX - this.touchStart.x) * this.options.touchMultiplier;
    const deltaY = -(clientY - this.touchStart.y) * this.options.touchMultiplier;
    this.touchStart.x = clientX;
    this.touchStart.y = clientY;
    this.lastDelta = {
      x: deltaX,
      y: deltaY
    };
    this.emitter.emit("scroll", {
      deltaX,
      deltaY,
      event
    });
  };
  onTouchEnd = (event) => {
    this.emitter.emit("scroll", {
      deltaX: this.lastDelta.x,
      deltaY: this.lastDelta.y,
      event
    });
  };
  /** Event handler for 'wheel' event */
  onWheel = (event) => {
    const { deltaMode } = event;
    let { deltaX, deltaY } = event;
    const multiplierX = getDeltaMultiplier(deltaMode, this.window.width);
    const multiplierY = getDeltaMultiplier(deltaMode, this.window.height);
    deltaX *= multiplierX;
    deltaY *= multiplierY;
    deltaX *= this.options.wheelMultiplier;
    deltaY *= this.options.wheelMultiplier;
    this.emitter.emit("scroll", {
      deltaX,
      deltaY,
      event
    });
  };
  onWindowResize = () => {
    this.window = {
      width: window.innerWidth,
      height: window.innerHeight
    };
  };
};
var defaultEasing = (t) => Math.min(1, 1.001 - 2 ** (-10 * t));
var instancesRegistry = /* @__PURE__ */ new WeakMap();
var Lenis = class Lenis2 {
  _isScrolling = false;
  _isStopped = false;
  _isLocked = false;
  _isManuallyLocked = false;
  _preventNextNativeScrollEvent = false;
  _resetVelocityTimeout = null;
  _rafId = null;
  _isDraggingSelection = false;
  _pressedNode = null;
  nestedInstances = /* @__PURE__ */ new Set();
  _nestedSweepFrame = 0;
  _adopter = null;
  reducedMotionMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  /**
  * Whether or not the user is touching the screen
  */
  isTouching;
  /**
  * Whether or not the device is running iOS
  */
  isIos;
  /**
  * The time in ms since the lenis instance was created
  */
  time = 0;
  /**
  * User data that will be forwarded through the scroll event
  *
  * @example
  * lenis.scrollTo(100, {
  *   userData: {
  *     foo: 'bar'
  *   }
  * })
  */
  userData = {};
  /**
  * The last velocity of the scroll
  */
  lastVelocity = 0;
  /**
  * The current velocity of the scroll
  */
  velocity = 0;
  /**
  * The direction of the scroll
  */
  direction = 0;
  /**
  * The options passed to the lenis instance
  */
  options;
  /**
  * The target scroll value
  */
  targetScroll;
  /**
  * The animated scroll value
  */
  animatedScroll;
  animate = new Animate();
  emitter = new Emitter();
  dimensions;
  virtualScroll;
  /**
  * The Lenis instance mounted on `element`, created manually or adopted via
  * `allowNestedScroll: 'smooth'`, if any
  *
  * @param element The wrapper element (use `document.documentElement` for the window instance)
  */
  static get(element) {
    return instancesRegistry.get(element);
  }
  constructor({ wrapper = window, content = document.documentElement, eventsTarget = wrapper, smoothWheel = true, syncTouch = false, syncTouchLerp = 0.075, touchInertiaExponent = 1.7, duration, easing, lerp: lerp3 = 0.1, infinite = false, orientation = "vertical", gestureOrientation = orientation === "horizontal" ? "both" : "vertical", touchMultiplier = 1, wheelMultiplier = 1, autoResize = true, prevent, virtualScroll, overscroll = true, autoRaf = false, anchors = false, autoToggle = false, allowNestedScroll = false, __experimental__naiveDimensions = false, naiveDimensions = __experimental__naiveDimensions, stopInertiaOnNavigate = false, respectReducedMotion = true, smoothKeyboard = false } = {}) {
    window.lenisVersion = version;
    if (!window.lenis) window.lenis = {};
    window.lenis.version = version;
    if (orientation === "horizontal") window.lenis.horizontal = true;
    if (syncTouch === true) window.lenis.touch = true;
    this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent);
    if (!wrapper || wrapper === document.documentElement) wrapper = window;
    if (typeof duration === "number" && typeof easing !== "function") easing = defaultEasing;
    else if (typeof easing === "function" && typeof duration !== "number") duration = 1;
    this.options = {
      wrapper,
      content,
      eventsTarget,
      smoothWheel,
      syncTouch,
      syncTouchLerp,
      touchInertiaExponent,
      duration,
      easing,
      lerp: lerp3,
      infinite,
      gestureOrientation,
      orientation,
      touchMultiplier,
      wheelMultiplier,
      autoResize,
      prevent,
      virtualScroll,
      overscroll,
      autoRaf,
      anchors,
      autoToggle,
      allowNestedScroll,
      naiveDimensions,
      stopInertiaOnNavigate,
      respectReducedMotion,
      smoothKeyboard
    };
    this.dimensions = new Dimensions(wrapper, content, { autoResize });
    this.updateClassName();
    this.targetScroll = this.animatedScroll = this.actualScroll;
    this.options.wrapper.addEventListener("scroll", this.onNativeScroll);
    this.options.wrapper.addEventListener("scrollend", this.onScrollEnd, { capture: true });
    if (this.options.anchors || this.options.stopInertiaOnNavigate) this.options.wrapper.addEventListener("click", this.onClick);
    this.options.wrapper.addEventListener("pointerdown", this.onPointerDown);
    this.virtualScroll = new VirtualScroll(eventsTarget, {
      touchMultiplier,
      wheelMultiplier
    });
    this.virtualScroll.on("scroll", this.onVirtualScroll);
    if (this.options.smoothKeyboard) {
      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keydown", this.onKeyDownCapture, { capture: true });
      window.addEventListener("pointerdown", this.onPress, { capture: true });
    }
    if (this.options.autoToggle) {
      this.checkOverflow();
      this.rootElement.addEventListener("transitionend", this.onTransitionEnd);
    }
    instancesRegistry.set(this.rootElement, this);
  }
  /**
  * Destroy the lenis instance, remove all event listeners and clean up the class name
  */
  destroy() {
    for (const child of this.nestedInstances) child.destroy();
    this.nestedInstances.clear();
    if (instancesRegistry.get(this.rootElement) === this) instancesRegistry.delete(this.rootElement);
    this.emitter.destroy();
    if (this._resetVelocityTimeout !== null) {
      clearTimeout(this._resetVelocityTimeout);
      this._resetVelocityTimeout = null;
    }
    this.options.wrapper.removeEventListener("scroll", this.onNativeScroll);
    this.options.wrapper.removeEventListener("scrollend", this.onScrollEnd, { capture: true });
    this.options.wrapper.removeEventListener("pointerdown", this.onPointerDown);
    if (this.options.anchors || this.options.stopInertiaOnNavigate) this.options.wrapper.removeEventListener("click", this.onClick);
    if (this.options.smoothKeyboard) {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keydown", this.onKeyDownCapture, { capture: true });
      window.removeEventListener("pointerdown", this.onPress, { capture: true });
    }
    if (this.options.autoToggle) this.rootElement.removeEventListener("transitionend", this.onTransitionEnd);
    this.virtualScroll.destroy();
    this.dimensions.destroy();
    this.cleanUpClassName();
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }
  on(event, callback) {
    return this.emitter.on(event, callback);
  }
  off(event, callback) {
    return this.emitter.off(event, callback);
  }
  onScrollEnd = (e) => {
    if (!(e instanceof CustomEvent)) {
      if (this.isScrolling === "smooth" || this.isScrolling === false) e.stopPropagation();
    }
  };
  dispatchScrollendEvent = () => {
    this.options.wrapper.dispatchEvent(new CustomEvent("scrollend", {
      bubbles: this.options.wrapper === window,
      detail: { lenisScrollEnd: true }
    }));
  };
  get overflow() {
    const property = this.isHorizontal ? "overflow-x" : "overflow-y";
    return getComputedStyle(this.rootElement)[property];
  }
  checkOverflow() {
    if (["hidden", "clip"].includes(this.overflow)) this.internalStop();
    else this.internalStart();
  }
  onTransitionEnd = (event) => {
    if (event.propertyName?.includes("overflow") && event.target === this.rootElement) this.checkOverflow();
  };
  setScroll(scroll) {
    if (this.isHorizontal) this.options.wrapper.scrollTo({
      left: scroll,
      behavior: "instant"
    });
    else this.options.wrapper.scrollTo({
      top: scroll,
      behavior: "instant"
    });
  }
  onClick = (event) => {
    const linkElementsUrls = event.composedPath().flatMap((node) => {
      if (!(node instanceof HTMLAnchorElement && node.href)) return [];
      try {
        return [new URL(node.href)];
      } catch {
        return [];
      }
    });
    const currentUrl = new URL(window.location.href);
    if (this.options.anchors) {
      const anchorElementUrl = linkElementsUrls.find((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname === targetUrl.pathname && targetUrl.hash);
      if (anchorElementUrl) {
        const options = typeof this.options.anchors === "object" && this.options.anchors ? this.options.anchors : void 0;
        const { hash } = anchorElementUrl;
        const target2 = document.getElementById(hash.slice(1)) ? hash : hash.replace(/(?:%[\da-f]{2})+/gi, (sequence) => {
          try {
            return decodeURIComponent(sequence);
          } catch {
            return sequence;
          }
        });
        this.scrollTo(target2, options);
        return;
      }
    }
    if (this.options.stopInertiaOnNavigate) {
      if (linkElementsUrls.some((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname !== targetUrl.pathname)) {
        this.internalReset();
        return;
      }
    }
  };
  onPointerDown = (event) => {
    if (event.button === 1) this.internalReset();
  };
  onPress = (event) => {
    if (event.target instanceof Node) this._pressedNode = new WeakRef(event.target);
  };
  onKeyDownCapture = () => {
    window.removeEventListener("keydown", this.onKeyDown);
    window.addEventListener("keydown", this.onKeyDown);
  };
  onKeyDown = (event) => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    let composedPath = event.composedPath();
    if (usesKey(composedPath[0], event.key)) return;
    const pressedNode = this._pressedNode?.deref();
    if (composedPath[0] === document.body && pressedNode?.isConnected) {
      composedPath = [];
      for (let node = pressedNode; node; node = node.parentNode ?? node.host ?? null) composedPath.push(node);
    }
    if (!composedPath.includes(this.rootElement)) return;
    if (this.prefersReducedMotion) return;
    const delta = getKeyDelta(event, this.isHorizontal ? this.dimensions.width : this.dimensions.height, this.options.infinite ? modulo(this.targetScroll, this.limit) : this.targetScroll, this.limit);
    if (!delta) return;
    this.onVirtualScroll({
      ...delta,
      event
    }, composedPath);
  };
  isTouchOnSelectionHandle(event) {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return false;
    const touch2 = event.targetTouches[0] ?? event.changedTouches[0];
    if (!touch2) return false;
    const rects = selection.getRangeAt(0).getClientRects();
    if (rects.length === 0) return false;
    const first2 = rects[0];
    const last = rects[rects.length - 1];
    const HANDLE_RADIUS = 40;
    const nearStart = Math.hypot(touch2.clientX - first2.left, touch2.clientY - first2.top) <= HANDLE_RADIUS;
    const nearEnd = Math.hypot(touch2.clientX - last.right, touch2.clientY - last.bottom) <= HANDLE_RADIUS;
    return nearStart || nearEnd;
  }
  onVirtualScroll = (data, eventPath = data.event.composedPath()) => {
    if (typeof this.options.virtualScroll === "function" && this.options.virtualScroll(data) === false) return;
    const { deltaX, deltaY, event } = data;
    this.emitter.emit("virtual-scroll", {
      deltaX,
      deltaY,
      event
    });
    if (event.ctrlKey) return;
    if (event.lenisStopPropagation) return;
    const isTouch = event.type.includes("touch");
    const isWheel = event.type.includes("wheel");
    const isKeyboard = event.type === "keydown";
    if (isTouch && this.isIos) {
      if (event.type === "touchstart") this._isDraggingSelection = this.isTouchOnSelectionHandle(event);
      if (this._isDraggingSelection) {
        if (event.type === "touchend") this._isDraggingSelection = false;
        return;
      }
    }
    this.isTouching = event.type === "touchstart" || event.type === "touchmove";
    const isClickOrTap = deltaX === 0 && deltaY === 0;
    if (this.options.syncTouch && isTouch && event.type === "touchstart" && isClickOrTap && !this.isStopped && !this.isLocked) {
      this.internalReset();
      return;
    }
    const isUnknownGesture = this.options.gestureOrientation === "vertical" && deltaY === 0 || this.options.gestureOrientation === "horizontal" && deltaX === 0;
    const isSmoothNested = this.options.allowNestedScroll === "smooth";
    if (isClickOrTap) return;
    if (isUnknownGesture && !isSmoothNested) return;
    const gestureOrientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
    if (this._adopter && gestureOrientation !== (this.isHorizontal ? "horizontal" : "vertical")) return;
    const composedPath = eventPath.slice(0, eventPath.indexOf(this.rootElement));
    const prevent = this.options.prevent;
    const isPrevented = (node) => typeof prevent === "function" && prevent?.(node) || node.hasAttribute?.("data-lenis-prevent") || gestureOrientation === "vertical" && node.hasAttribute?.("data-lenis-prevent-vertical") || gestureOrientation === "horizontal" && node.hasAttribute?.("data-lenis-prevent-horizontal") || isTouch && node.hasAttribute?.("data-lenis-prevent-touch") || isWheel && node.hasAttribute?.("data-lenis-prevent-wheel") || isKeyboard && node.hasAttribute?.("data-lenis-prevent-keyboard");
    const nestedNode = composedPath.find((node) => node instanceof HTMLElement && (isPrevented(node) || (this.options.allowNestedScroll || isKeyboard) && this.hasNestedScroll(node, {
      deltaX,
      deltaY
    })));
    if (nestedNode) {
      if (isSmoothNested && (isWheel && this.options.smoothWheel || isTouch && this.options.syncTouch) && !composedPath.slice(composedPath.indexOf(nestedNode)).some((node) => node instanceof HTMLElement && isPrevented(node)) && this.isNestedAdoptable(nestedNode)) this.adoptNestedScroller(nestedNode, data);
      return;
    }
    if (isUnknownGesture) return;
    const isSmooth = this.options.syncTouch && isTouch || this.options.smoothWheel && isWheel || isKeyboard;
    const isNativePan = !isSmooth && event.type === "touchmove" && !event.cancelable;
    if (this.isStopped || this.isLocked && !isNativePan) {
      if (event.cancelable) event.preventDefault();
      return;
    }
    if (!isSmooth) {
      this.isScrolling = "native";
      this.isLocked = false;
      this.animate.stop();
      this.settleNativeScrollLater();
      event.lenisStopPropagation = true;
      return;
    }
    let delta = deltaY;
    if (this.options.gestureOrientation === "both") delta = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;
    else if (this.options.gestureOrientation === "horizontal") delta = deltaX;
    if (!this.options.overscroll || this.options.infinite || this.options.wrapper !== window && this.limit > 0 && (this.animatedScroll > 0 && this.animatedScroll < this.limit || this.animatedScroll === 0 && (this._adopter ? delta : deltaY) > 0 || this.animatedScroll === this.limit && (this._adopter ? delta : deltaY) < 0)) event.lenisStopPropagation = true;
    if (event.cancelable) event.preventDefault();
    const isSyncTouch = isTouch && this.options.syncTouch;
    const hasTouchInertia = isTouch && event.type === "touchend";
    if (hasTouchInertia) delta = Math.sign(delta) * Math.abs(this.velocity) ** this.options.touchInertiaExponent;
    this.scrollTo(this.targetScroll + delta, {
      programmatic: false,
      ...isSyncTouch ? { lerp: hasTouchInertia ? this.options.syncTouchLerp : 1 } : {
        lerp: this.options.lerp,
        duration: this.options.duration,
        easing: this.options.easing
      }
    });
  };
  /**
  * Force lenis to recalculate the dimensions
  */
  resize() {
    this.sweepNestedInstances();
    this.dimensions.resize();
    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.emit();
  }
  emit() {
    this.emitter.emit("scroll", this);
  }
  onNativeScroll = () => {
    if (this._resetVelocityTimeout !== null) {
      clearTimeout(this._resetVelocityTimeout);
      this._resetVelocityTimeout = null;
    }
    if (this._preventNextNativeScrollEvent) {
      this._preventNextNativeScrollEvent = false;
      return;
    }
    if (this.isScrolling === false || this.isScrolling === "native") {
      const lastScroll = this.animatedScroll;
      this.animatedScroll = this.targetScroll = this.actualScroll;
      this.lastVelocity = this.velocity;
      this.velocity = this.animatedScroll - lastScroll;
      this.direction = Math.sign(this.animatedScroll - lastScroll);
      if (!this.isStopped) this.isScrolling = "native";
      this.emit();
      this.settleNativeScrollLater();
    }
  };
  /**
  * End a native scroll 400ms after the last native scroll event or
  * non-smoothed gesture
  */
  settleNativeScrollLater() {
    if (this._resetVelocityTimeout !== null) clearTimeout(this._resetVelocityTimeout);
    this._resetVelocityTimeout = setTimeout(() => {
      this._resetVelocityTimeout = null;
      if (this.isScrolling === "smooth") return;
      if (this.isScrolling === false && this.velocity === 0) return;
      this.lastVelocity = this.velocity;
      this.velocity = 0;
      this.isScrolling = false;
      this.emit();
    }, 400);
  }
  internalReset() {
    this.isLocked = false;
    this.isScrolling = false;
    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.lastVelocity = this.velocity = 0;
    this.animate.stop();
  }
  /**
  * Stop the current scroll animation where it is and sync Lenis to the page
  *
  * Call it before something else scrolls the page, like a client-side router
  * on navigation, so Lenis doesn't carry on toward its previous target.
  */
  reset() {
    this.internalReset();
    this.emit();
  }
  /**
  * Start lenis scroll after it has been stopped
  */
  start() {
    if (!this.isStopped) return;
    if (this.options.autoToggle) {
      this.rootElement.style.removeProperty("overflow");
      return;
    }
    this.internalStart();
  }
  internalStart() {
    if (!this.isStopped) return;
    this.internalReset();
    this.isStopped = false;
    this.emit();
  }
  /**
  * Stop lenis scroll
  */
  stop() {
    if (this.isStopped) return;
    if (this.options.autoToggle) {
      this.rootElement.style.setProperty("overflow", "clip");
      return;
    }
    this.internalStop();
  }
  internalStop() {
    if (this.isStopped) return;
    this.internalReset();
    this.isStopped = true;
    this.emit();
  }
  /**
  * Block wheel and touch gestures until `unlock()`, like
  * `scrollTo(target, { lock: true })` does for the length of its scroll
  *
  * Unlike `stop()`, the page stays scrollable: `scrollTo` and native scrolling
  * (keyboard, scrollbar, a native touch pan already under way) still run.
  */
  lock() {
    this._isManuallyLocked = true;
    this.updateClassName();
  }
  /**
  * Release the lock
  */
  unlock() {
    this._isManuallyLocked = false;
    this._isLocked = false;
    this.updateClassName();
  }
  /**
  * RequestAnimationFrame for lenis
  *
  * @param time The time in ms from an external clock like `requestAnimationFrame` or Tempus
  */
  raf = (time) => {
    const lastTime = this.time || time;
    this.time = time;
    this.animate.advance((time - lastTime) * 1e-3);
    if (this.nestedInstances.size > 0) {
      for (const child of this.nestedInstances) {
        child.time = lastTime;
        child.raf(time);
      }
      if (++this._nestedSweepFrame >= 60) {
        this._nestedSweepFrame = 0;
        this.sweepNestedInstances();
      }
    }
    if (this.options.autoRaf) this._rafId = this.isAnimating ? requestAnimationFrame(this.raf) : null;
  };
  /** Whether this instance or one it adopted has an animation running */
  get isAnimating() {
    if (this.animate.isRunning) return true;
    for (const child of this.nestedInstances) if (child.isAnimating) return true;
    return false;
  }
  /** Start the `autoRaf` loop if it is idle */
  startRaf() {
    if (this._adopter) return this._adopter.startRaf();
    if (!this.options.autoRaf || this._rafId !== null) return;
    this._rafId = requestAnimationFrame((time) => {
      this.time = time - 1e3 / 60;
      this.raf(time);
    });
  }
  /**
  * Scroll to a target value
  *
  * @param target The target value to scroll to
  * @param options The options for the scroll
  *
  * @example
  * lenis.scrollTo(100, {
  *   offset: 100,
  *   duration: 1,
  *   easing: (t) => 1 - Math.cos((t * Math.PI) / 2),
  *   lerp: 0.1,
  *   onStart: () => {
  *     console.log('onStart')
  *   },
  *   onComplete: () => {
  *     console.log('onComplete')
  *   },
  * })
  */
  scrollTo(_target, { offset = 0, immediate = false, lock = false, programmatic = true, lerp: lerp3 = programmatic ? this.options.lerp : void 0, duration = programmatic ? this.options.duration : void 0, easing = programmatic ? this.options.easing : void 0, onStart, onComplete, force = false, userData } = {}) {
    if (this.prefersReducedMotion) {
      if (programmatic) immediate = true;
      else {
        lerp3 = 1;
        duration = void 0;
        easing = void 0;
      }
    }
    if ((this.isStopped || this._isLocked) && !force) return;
    let target2 = _target;
    let adjustedOffset = offset;
    if (typeof target2 === "string" && [
      "top",
      "left",
      "start",
      "#"
    ].includes(target2)) target2 = 0;
    else if (typeof target2 === "string" && [
      "bottom",
      "right",
      "end"
    ].includes(target2)) target2 = this.limit;
    else {
      let node = null;
      if (typeof target2 === "string") {
        node = target2.startsWith("#") ? document.getElementById(target2.slice(1)) : document.querySelector(target2);
        if (!node) {
          if (target2 === "#top") target2 = 0;
          else console.warn("Lenis: Target not found", target2);
        }
      } else if (target2 instanceof Element) node = target2;
      if (node) {
        if (this.options.wrapper !== window) {
          const wrapperRect = this.rootElement.getBoundingClientRect();
          adjustedOffset -= this.isHorizontal ? wrapperRect.left : wrapperRect.top;
        }
        const rect = node.getBoundingClientRect();
        const targetStyle = getComputedStyle(node);
        const scrollMargin = this.isHorizontal ? Number.parseFloat(targetStyle.scrollMarginLeft) : Number.parseFloat(targetStyle.scrollMarginTop);
        const containerStyle = getComputedStyle(this.rootElement);
        const scrollPadding = this.isHorizontal ? Number.parseFloat(containerStyle.scrollPaddingLeft) : Number.parseFloat(containerStyle.scrollPaddingTop);
        target2 = (this.isHorizontal ? rect.left : rect.top) + this.animatedScroll - (Number.isNaN(scrollMargin) ? 0 : scrollMargin) - (Number.isNaN(scrollPadding) ? 0 : scrollPadding);
      }
    }
    if (typeof target2 !== "number") return;
    target2 += adjustedOffset;
    if (this.options.infinite) {
      if (programmatic) {
        this.targetScroll = this.animatedScroll = this.scroll;
        const distance = target2 - this.animatedScroll;
        if (distance > this.limit / 2) target2 -= this.limit;
        else if (distance < -this.limit / 2) target2 += this.limit;
      }
    } else target2 = clamp(0, target2, this.limit);
    if (target2 === this.targetScroll) {
      onStart?.(this);
      onComplete?.(this);
      return;
    }
    this.userData = userData ?? {};
    if (immediate) {
      this.animatedScroll = this.targetScroll = target2;
      this.setScroll(this.scroll);
      this.internalReset();
      this.preventNextNativeScrollEvent();
      this.emit();
      onComplete?.(this);
      this.userData = {};
      requestAnimationFrame(() => {
        this.dispatchScrollendEvent();
      });
      return;
    }
    if (!programmatic) this.targetScroll = target2;
    if (typeof duration === "number" && typeof easing !== "function") easing = defaultEasing;
    else if (typeof easing === "function" && typeof duration !== "number") duration = 1;
    this.animate.fromTo(this.animatedScroll, target2, {
      duration,
      easing,
      lerp: lerp3,
      onStart: () => {
        if (lock) this.isLocked = true;
        this.isScrolling = "smooth";
        onStart?.(this);
      },
      onUpdate: (value, completed) => {
        this.isScrolling = "smooth";
        this.lastVelocity = this.velocity;
        this.velocity = value - this.animatedScroll;
        this.direction = Math.sign(this.velocity);
        this.animatedScroll = value;
        this.setScroll(this.scroll);
        if (programmatic) this.targetScroll = value;
        if (!completed) this.emit();
        if (completed) {
          this.internalReset();
          this.emit();
          onComplete?.(this);
          this.userData = {};
          requestAnimationFrame(() => {
            this.dispatchScrollendEvent();
          });
          this.preventNextNativeScrollEvent();
        }
      }
    });
    this.startRaf();
  }
  preventNextNativeScrollEvent() {
    this._preventNextNativeScrollEvent = true;
    requestAnimationFrame(() => {
      this._preventNextNativeScrollEvent = false;
    });
  }
  /**
  * Destroy adopted instances whose element left the DOM. `destroy` cascades,
  * so the adopted instances of an unmounted subtree go with it.
  */
  sweepNestedInstances() {
    for (const child of this.nestedInstances) if (!child.rootElement.isConnected) {
      this.nestedInstances.delete(child);
      child.destroy();
    }
  }
  /** Whether a nested scroller can be adopted by `allowNestedScroll: 'smooth'` */
  isNestedAdoptable(element) {
    if (instancesRegistry.has(element)) return false;
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement || element.isContentEditable) return false;
    return true;
  }
  /**
  * `allowNestedScroll: 'smooth'`: mount a Lenis instance on the nested scroller
  * the user just scrolled, with this instance's config (including
  * `allowNestedScroll`, so it recurses), and hand it the in-flight gesture.
  * The child is advanced by this instance's raf and destroyed with it.
  */
  adoptNestedScroller(element, data) {
    const style = getComputedStyle(element);
    const isScrollableX = [
      "auto",
      "overlay",
      "scroll"
    ].includes(style.overflowX) && element.scrollWidth > element.clientWidth;
    const isScrollableY = [
      "auto",
      "overlay",
      "scroll"
    ].includes(style.overflowY) && element.scrollHeight > element.clientHeight;
    const orientation = isScrollableX && !isScrollableY ? "horizontal" : "vertical";
    const isPageHorizontal = window.lenis?.horizontal;
    const child = new Lenis2({
      wrapper: element,
      content: element.firstElementChild ?? element,
      eventsTarget: element,
      orientation,
      gestureOrientation: orientation,
      smoothWheel: this.options.smoothWheel,
      syncTouch: this.options.syncTouch,
      syncTouchLerp: this.options.syncTouchLerp,
      touchInertiaExponent: this.options.touchInertiaExponent,
      duration: this.options.duration,
      easing: this.options.easing,
      lerp: this.options.lerp,
      touchMultiplier: this.options.touchMultiplier,
      wheelMultiplier: this.options.wheelMultiplier,
      autoResize: this.options.autoResize,
      prevent: this.options.prevent,
      overscroll: this.options.overscroll,
      allowNestedScroll: this.options.allowNestedScroll,
      naiveDimensions: this.options.naiveDimensions,
      respectReducedMotion: this.options.respectReducedMotion,
      smoothKeyboard: this.options.smoothKeyboard,
      infinite: false,
      anchors: false,
      autoToggle: false,
      stopInertiaOnNavigate: false,
      autoRaf: false
    });
    child._adopter = this;
    if (window.lenis) window.lenis.horizontal = isPageHorizontal;
    this.nestedInstances.add(child);
    if (data.event.type.includes("touch")) {
      child.virtualScroll.touchStart.x = this.virtualScroll.touchStart.x;
      child.virtualScroll.touchStart.y = this.virtualScroll.touchStart.y;
      child.virtualScroll.lastDelta.x = this.virtualScroll.lastDelta.x;
      child.virtualScroll.lastDelta.y = this.virtualScroll.lastDelta.y;
    }
    child.onVirtualScroll(data);
  }
  hasNestedScroll(node, { deltaX, deltaY }) {
    const time = Date.now();
    if (!node._lenis) node._lenis = {};
    const cache = node._lenis;
    let hasOverflowX;
    let hasOverflowY;
    let isScrollableX;
    let isScrollableY;
    let hasOverscrollBehaviorX;
    let hasOverscrollBehaviorY;
    let scrollWidth;
    let scrollHeight;
    let clientWidth;
    let clientHeight;
    if (time - (cache.time ?? 0) > 2e3) {
      cache.time = Date.now();
      const computedStyle = window.getComputedStyle(node);
      cache.computedStyle = computedStyle;
      hasOverflowX = [
        "auto",
        "overlay",
        "scroll"
      ].includes(computedStyle.overflowX);
      hasOverflowY = [
        "auto",
        "overlay",
        "scroll"
      ].includes(computedStyle.overflowY);
      hasOverscrollBehaviorX = ["auto"].includes(computedStyle.overscrollBehaviorX);
      hasOverscrollBehaviorY = ["auto"].includes(computedStyle.overscrollBehaviorY);
      cache.hasOverflowX = hasOverflowX;
      cache.hasOverflowY = hasOverflowY;
      if (!(hasOverflowX || hasOverflowY)) return false;
      scrollWidth = node.scrollWidth;
      scrollHeight = node.scrollHeight;
      clientWidth = node.clientWidth;
      clientHeight = node.clientHeight;
      isScrollableX = scrollWidth > clientWidth;
      isScrollableY = scrollHeight > clientHeight;
      cache.isScrollableX = isScrollableX;
      cache.isScrollableY = isScrollableY;
      cache.scrollWidth = scrollWidth;
      cache.scrollHeight = scrollHeight;
      cache.clientWidth = clientWidth;
      cache.clientHeight = clientHeight;
      cache.hasOverscrollBehaviorX = hasOverscrollBehaviorX;
      cache.hasOverscrollBehaviorY = hasOverscrollBehaviorY;
    } else {
      isScrollableX = cache.isScrollableX;
      isScrollableY = cache.isScrollableY;
      hasOverflowX = cache.hasOverflowX;
      hasOverflowY = cache.hasOverflowY;
      scrollWidth = cache.scrollWidth;
      scrollHeight = cache.scrollHeight;
      clientWidth = cache.clientWidth;
      clientHeight = cache.clientHeight;
      hasOverscrollBehaviorX = cache.hasOverscrollBehaviorX;
      hasOverscrollBehaviorY = cache.hasOverscrollBehaviorY;
    }
    if (!(hasOverflowX && isScrollableX || hasOverflowY && isScrollableY)) return false;
    const orientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
    let scroll;
    let maxScroll;
    let delta;
    let hasOverflow;
    let isScrollable;
    let hasOverscrollBehavior;
    if (orientation === "horizontal") {
      scroll = Math.round(node.scrollLeft);
      maxScroll = scrollWidth - clientWidth;
      delta = deltaX;
      hasOverflow = hasOverflowX;
      isScrollable = isScrollableX;
      hasOverscrollBehavior = hasOverscrollBehaviorX;
    } else if (orientation === "vertical") {
      scroll = Math.round(node.scrollTop);
      maxScroll = scrollHeight - clientHeight;
      delta = deltaY;
      hasOverflow = hasOverflowY;
      isScrollable = isScrollableY;
      hasOverscrollBehavior = hasOverscrollBehaviorY;
    } else return false;
    if (!hasOverscrollBehavior && (scroll >= maxScroll || scroll <= 0)) return true;
    return (delta > 0 ? scroll < maxScroll : scroll > 0) && hasOverflow && isScrollable;
  }
  /**
  * The root element on which lenis is instanced
  */
  get rootElement() {
    return this.options.wrapper === window ? document.documentElement : this.options.wrapper;
  }
  /**
  * The limit which is the maximum scroll value
  */
  get limit() {
    if (this.options.naiveDimensions) {
      if (this.isHorizontal) return this.rootElement.scrollWidth - this.rootElement.clientWidth;
      return this.rootElement.scrollHeight - this.rootElement.clientHeight;
    }
    return this.dimensions.limit[this.isHorizontal ? "x" : "y"];
  }
  /**
  * Whether or not the scroll is horizontal
  */
  get isHorizontal() {
    return this.options.orientation === "horizontal";
  }
  /**
  * The actual scroll value
  */
  get actualScroll() {
    const wrapper = this.options.wrapper;
    return this.isHorizontal ? wrapper.scrollX ?? wrapper.scrollLeft : wrapper.scrollY ?? wrapper.scrollTop;
  }
  /**
  * The current scroll value
  */
  get scroll() {
    return this.options.infinite ? modulo(this.animatedScroll, this.limit) : this.animatedScroll;
  }
  /**
  * The progress of the scroll relative to the limit
  */
  get progress() {
    return this.limit === 0 ? 1 : this.scroll / this.limit;
  }
  /**
  * Current scroll state
  */
  get isScrolling() {
    return this._isScrolling;
  }
  set isScrolling(value) {
    if (this._isScrolling !== value) {
      this._isScrolling = value;
      this.updateClassName();
    }
  }
  /**
  * Check if lenis is stopped
  */
  get isStopped() {
    return this._isStopped;
  }
  set isStopped(value) {
    if (this._isStopped !== value) {
      this._isStopped = value;
      this.updateClassName();
    }
  }
  /**
  * Check if lenis is locked
  */
  get isLocked() {
    return this._isLocked || this._isManuallyLocked;
  }
  set isLocked(value) {
    if (this._isLocked !== value) {
      this._isLocked = value;
      this.updateClassName();
    }
  }
  /**
  * Check if lenis is smooth scrolling
  */
  get isSmooth() {
    return this.isScrolling === "smooth";
  }
  /**
  * Whether the user prefers reduced motion and lenis is honoring it (see `respectReducedMotion` option)
  */
  get prefersReducedMotion() {
    return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches;
  }
  /**
  * The class name applied to the wrapper element
  */
  get className() {
    let className = "lenis";
    if (this.options.autoToggle) className += " lenis-autoToggle";
    if (this.isStopped) className += " lenis-stopped";
    if (this.isLocked) className += " lenis-locked";
    if (this.isScrolling) className += " lenis-scrolling";
    if (this.isScrolling === "smooth") className += " lenis-smooth";
    return className;
  }
  updateClassName() {
    this.cleanUpClassName();
    this.className.split(" ").forEach((className) => {
      this.rootElement.classList.add(className);
    });
  }
  cleanUpClassName() {
    for (const className of Array.from(this.rootElement.classList)) if (className === "lenis" || className.startsWith("lenis-")) this.rootElement.classList.remove(className);
  }
};

// rohith-portfolio-v4/src/js/gl/look.js
var LOOK = {
  field: { rx: -1.02, rz: 0.42, box: [0.7084, 1, 0.0551], up: [0, 0, 1], spin: "rz", rad: 1.3 },
  wallets: { rx: -0.08, ry: 0.36, box: [0.7111, 1, 0.3019], up: [0, 0, 1], spin: "ry", rad: 1.3 },
  facade: { rx: 0.06, ry: 0.24, box: [1, 0.62, 0.4], up: [0, 1, 0], spin: "ry", rad: 1.35, lit: true },
  rice: { rx: 0.62, ry: 0.3, box: [1, 0.3, 0.84], up: [0, 1, 0], spin: "ry", rad: 1.25 },
  sea: { rx: -1.02, rz: 0.2, box: [1, 0.6659, 0.196], up: [0, 0, 1], spin: "rz", rad: 1.3, dark: true },
  room: { rx: 0.56, ry: -0.72, box: [0.665, 0.4099, 1], up: [0, 1, 0], spin: "ry", rad: 1.35 }
};
LOOK["facade:raw"] = LOOK.facade;

// rohith-portfolio-v4/src/js/gl/solid.js
var VS = (
  /* glsl */
  `
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol; layout(location=3) in vec3 aPiv; layout(location=4) in vec4 aPar;
  uniform mat4 uM, uLens, uSun, uNode[10]; uniform float uShow, uTime, uYear, uRaw, uDist; uniform vec3 uUp, uCam; uniform vec4 uGlass, uSweep; uniform highp sampler2D uData;
  out vec3 vW, vN, vP; out vec4 vC, vS; out vec2 vQ; out float vE, vG; flat out int vM;
  float green(int i){ int y = int(floor(uYear)); float f = smoothstep(.0, 1., clamp((fract(uYear) - .45) / .55, 0., 1.)); return mix(texelFetch(uData, ivec2(y % 8, i), 0).r, texelFetch(uData, ivec2((y + 1) % 8, i), 0).r, f); }
  void main(){
    int id = int(aPar.w + .5), node = id >> 4; vM = id & 15; vec3 p = aPos, n = aNrm; vE = aPar.z; vG = 0.; vQ = vec2(0.); vC = aCol;
    if (vM == 8) {
      float late = clamp(uShow * 1.5 - .5 * aPar.x, 0., 1.), r = clamp(uRaw + uSweep.w * smoothstep(-.012, .012, aPos.x - uSweep.x), 0., 1.); late = late * late * (3. - 2. * late);
      p = mix(aPos, aPiv, r); n = normalize(mix(aNrm, aCol.rgb * 2. - 1., r)); vec3 ray = p - uCam; p = mix(uCam + ray * (uDist / -ray.z), p, late); n = normalize(mix(vec3(0., 0., 1.), n, late)); vQ = aPar.xy; vG = r; vC.a = smoothstep(0., .25, uShow); vE = late;
    } else {
      float q = clamp(uShow * 2.3 - aPar.x * 1.3, 0., 1.) - 1., k = q <= -1. ? 0. : 1. + 2.1 * q * q * q + 1.1 * q * q;
      if (vM == 6) {
        float g = green(int(vE)), high = .008 + .062 * pow(clamp((g - .12) / .74, 0., 1.), 1.5); vG = g; vQ = aPos.xy - aPiv.xy;
        if (fract(vE) > .2) { float a = uTime * .16 + aPiv.x * 40.; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a)); p.xy = aPiv.xy + R * (p.xy - aPiv.xy); n.xy = R * n.xy; p.z += high; } else { p.z *= high; float a = -uTime * .16 - aPiv.x * 40.; vQ = mat2(cos(a), sin(a), -sin(a), cos(a)) * vQ; }
      }
      if (vM == 1 && vE > 0.) p += uUp * dot(p - aPiv, uUp) * .07 * sin(uTime * 1.3 + vE);
      p = aPiv + (p - aPiv) * k + uUp * aPar.y * (1. - k);
      if (uGlass.z > 0. && node == 0) { vec2 d = p.xy - uGlass.xy; float l = length(d) / uGlass.z; if (l < 1.) { p.xy = uGlass.xy + d * (1. + uGlass.w * (1. - l * l)); p.z += .05 * uGlass.w * (1. - l * l); } }
      if (node > 0) { mat4 A = uNode[node]; p = (A * vec4(p, 1.)).xyz; n = mat3(A) * n; }
    }
    vP = p; vec4 w = uM * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(uM) * n); vS = uSun * vec4(w.xyz + vN * .008, 1.);
  #ifdef SHADOW
    gl_Position = vS;
  #else
    gl_Position = uLens * vec4(w.xy, w.z - 3.7320508, 1.);
  #endif
  }`
);
var FS = (
  /* glsl */
  `
  in vec3 vW, vN, vP; in vec4 vC, vS; in vec2 vQ; in float vE, vG; flat in int vM;
  uniform float uAlpha, uTime, uShade, uTexel, uEye, uDark, uShow; uniform vec4 uScan, uSpot; uniform vec3 uSize, uEyeAt; uniform sampler2D uPic; uniform mediump sampler2DShadow uMap;
  vec3 lin(vec3 c){ return c * c; } vec3 hex(int h){ return lin(vec3(float(h >> 16 & 255), float(h >> 8 & 255), float(h & 255)) / 255.); }
  vec3 viridis(float t){ return vec3(.27773, .00541, .3341) + t * (vec3(.10509, 1.40461, 1.38459) + t * (vec3(-.33086, .21485, .0951) + t * (vec3(-4.63423, -5.7991, -19.33244) + t * (vec3(6.22827, 14.17993, 56.69055) + t * (vec3(4.77638, -13.74515, -65.35303) + t * vec3(-5.43546, 4.64585, 26.31244)))))); }
  float sun(){ if (uShade < .5) return 1.; vec3 c = vS.xyz * .5 + .5; if (c.x < .002 || c.y < .002 || c.x > .998 || c.y > .998 || c.z > 1.) return 1.; float s = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(uMap, vec3(c.xy + (vec2(x, y) + .5 * vec2(y, -x)) * uTexel, c.z - .0016)); return s / 9.; }
  vec3 crop(float g){ vec3 a = hex(0xcfb877), b = hex(0x9ab655), c = hex(0x3c9a5b), d = hex(0x0f6a52); return g < .35 ? mix(a, b, smoothstep(.1, .35, g)) : g < .65 ? mix(b, c, (g - .35) / .3) : mix(c, d, smoothstep(.65, .92, g)); }
  void main(){
    vec3 N = normalize(vN), V = normalize(vec3(0., 0., 3.7320508) - vW), L = normalize(vec3(-.5, .78, .62)), base = lin(vC.rgb), glow = vec3(0.); float a = vC.a, sp = .05, gl = 24., metal = 0., wrap = 0.;
    if (vM == 10) { float d = 1. - smoothstep(.0, 1., vE); outColour = vec4(vC.rgb * .0, a * d * d * uAlpha * smoothstep(0., .6, uShow)); outColour.rgb = vC.rgb * outColour.a; return; }
    if (vM == 4) { float f = a * (1. - vE) * uAlpha * smoothstep(.4, 1., uShow); outColour = vec4(vC.rgb * f, f * mix(.75, .35, uDark)); return; }
    if (vM == 9) { float f = pow(1. - abs(dot(N, V)), 2.2), h = pow(max(dot(N, normalize(L + V)), 0.), 90.); f = (a * (.35 + f) + h * .8) * uAlpha; outColour = vec4(mix(vC.rgb, vec3(1.), h) * f, f); return; }
    if (dot(N, V) < 0. && vM != 8) N = -N;
    if (vM == 1) { sp = .34; gl = 46.; } if (vM == 2) { metal = 1.; sp = 1.; gl = 70.; }
    if (vM == 5 || vM == 6) {
      float g = vM == 5 ? texture(uPic, vec2(vP.x / uSize.x, -vP.y / uSize.y) * .5 + .5).r * .9 : vG, top = step(.5, vN.y + vN.z);
      if (vM == 5) { base = mix(hex(0xd9cda6), hex(0x93a86f), smoothstep(.1, .5, g)); base *= .9 + 1.1 * (g - .14) * (1. - g); }
      else if (fract(vE) < .2) { float r = length(vQ), rr = r / uSize.z; base = crop(g); float t = fract(rr * 9.), q = fwidth(rr * 9.); base *= 1. - .2 * smoothstep(.16 + q, .04, abs(t - .5)) * smoothstep(.9, .3, q); float w = atan(vQ.y, vQ.x) / 6.28318 + .5; base *= .82 + .3 * w; if (dot(normalize(vN), normalize(vW)) > 2.) base *= .5; sp = .02; }
      else { sp = .3; }
      vec2 d = vP.xy - uScan.xy; float s = d.y * uScan.z, in_ = smoothstep(uSpot.x, uSpot.x - .012, abs(d.x)) * uScan.w; float t = -s / uSpot.y, on = in_ * step(0., t) * smoothstep(1., .0, t);
      if (vM == 5 || fract(vE) < .2) { vec3 v = lin(clamp(viridis(clamp((g - .1) / .8, 0., 1.)), 0., 1.)); base = mix(base, v, on * .82); glow += in_ * smoothstep(.02, .0, abs(s)) * vec3(.75, 1., .92) * .8 + v * on * .1; }
      if (uEye > 0.) { float r = distance(vP.xy, uEyeAt.xy) / uEyeAt.z; vec3 e = r < .52 ? hex(0x101f5c) : r < 1.02 ? hex(0x0f7f86) : r < 1.7 ? hex(0xb98a2e) : hex(0x5d8a3a); base = mix(base, e, uEye); }
    }
    if (vM == 7) { sp = .12; gl = 18.; float h = vE; float c = abs(fract(h * 16.) - .5) / fwidth(h * 16.); base *= 1. + .55 * (1. - smoothstep(.6, 1.6, .5 / max(fwidth(h*16.), 1e-4) - c)); float d = distance(vP.xy, uSpot.xy); glow += lin(vC.rgb + .12) * (1. - smoothstep(uSpot.z * .35, uSpot.z, d)) * vec3(1., .93, .72) * uSpot.w * (.35 + .65 * max(dot(N, normalize(vec3(0., .5, 1.))), 0.)); }
    if (vM == 8) { vec3 t = lin(texture(uPic, vQ).rgb); base = mix(t * 1.75, vec3(.74, .77, .78), .08 + .26 * vG); base = mix(t * 1.6, base, vE); sp = .03; wrap = mix(1., 0., vE); }
    if (vM == 12) { float x = vP.x * 15., id = floor(x), z = vP.z * 2.6 + fract(sin(id * 12.9) * 43758.5) * 3.; float g = fract(sin(dot(vec2(id, floor(z)), vec2(12.98, 78.2))) * 43758.5); base *= .86 + .2 * g + .03 * sin(vP.z * 160. + g * 40.); base *= 1. - .35 * smoothstep(.04, .01, min(fract(x), 1. - fract(x))) - .3 * smoothstep(.008, .002, min(fract(z), 1. - fract(z))); sp = .16; gl = 30.; }
    if (vM == 11) { float t = fract(vE - uTime * .22), w = smoothstep(.16, 0., t); glow += lin(vC.rgb) * w * 1.1 + vec3(1., .9, .6) * smoothstep(.03, 0., t) * .7; sp = .3; gl = 40.; }
    if (vM == 3) { outColour = vec4(vC.rgb * a * uAlpha, a * uAlpha); return; }
    float nl = max(dot(N, L), 0.), sh = nl > 0. ? sun() : 1.; nl = mix(nl, .82, wrap); vec3 sky = mix(vec3(.45, .50, .535), vec3(.17, .27, .36), uDark), low = mix(vec3(.235, .265, .285), vec3(.05, .10, .17), uDark), key = mix(vec3(.93, .885, .80), vec3(.72, .86, .92), uDark);
    vec3 amb = mix(low, sky, N.y * .5 + .5), c = base * (amb + key * nl * sh + .14 * max(dot(N, normalize(vec3(.8, .05, .45))), 0.));
    float s = pow(max(dot(N, normalize(L + V)), 0.), gl) * sp * sh, fr = pow(1. - max(dot(N, V), 0.), 4.);
    if (metal > .5) { vec3 R = reflect(-V, N); float e = .28 + .75 * smoothstep(-.35, .9, R.y) + .7 * smoothstep(.35, .5, R.x * .6 + R.y * .5) * smoothstep(.78, .6, R.x * .6 + R.y * .5); c = base * e * (.55 + .6 * sh) * 1.25 + s * mix(vec3(1.), base, .4) * .9; } else c += s + fr * sp * .8 * sky;
    c += glow; a *= uAlpha; outColour = vec4(sqrt(clamp(c, 0., 1.)) * a, a);
  }`
);
function makeSolid(gl, { base, lite }) {
  const main = program(gl, VS, FS), dark = program(gl, `#define SHADOW
${VS}`, "void main(){ outColour = vec4(1.); }"), models = /* @__PURE__ */ new Map(), wait2 = /* @__PURE__ */ new Map(), ID = new Float32Array(160);
  for (let i = 0; i < 10; i++) for (const k of [0, 5, 10, 15]) ID[i * 16 + k] = 1;
  const size = lite ? 1024 : 2048, map = gl.createTexture(), fb = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE0);
  const none = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, none);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  function upload(m) {
    const d = m.mesh.data(), vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, d.vert, gl.STATIC_DRAW);
    [[0, 3, gl.FLOAT, 0], [1, 3, gl.BYTE, 12], [2, 4, gl.UNSIGNED_BYTE, 16], [3, 3, gl.FLOAT, 20], [4, 4, gl.FLOAT, 32]].forEach(([i, k, t, o]) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, k, t, t !== gl.FLOAT, 48, o);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const tex = (src, f) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      f(src);
      return t;
    }, soft = (mip) => {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const pic = !m.pic ? none : m.pic.data ? tex(m.pic, (s) => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, s.w, s.h, 0, gl.RED, gl.UNSIGNED_BYTE, s.data);
      soft(false);
    }) : tex(m.pic, (s) => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
      gl.generateMipmap(gl.TEXTURE_2D);
      soft(true);
    }), table = m.table ? tex(m.table, (s) => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, s.w, s.h, 0, gl.RED, gl.FLOAT, s.data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }) : none;
    return { vao, solid: d.solid, clear: d.clear, pic, table, update: m.update, u: m.u || {}, nodes: ID.slice(), verts: m.mesh.count };
  }
  const load2 = (name) => {
    if (wait2.has(name)) return wait2.get(name);
    const job = import("./models-3RDNXXUO.js").then((k) => k.build(name, { base, lite })).then((m) => {
      const x = upload(m);
      models.set(name, x);
      return x;
    });
    wait2.set(name, job);
    job.catch(() => wait2.delete(name));
    return job;
  };
  const sun = new Float32Array(16), L = [-0.5, 0.78, 0.62].map((v) => v / Math.hypot(0.5, 0.78, 0.62)), X = [L[2], 0, -L[0]].map((v) => v / Math.hypot(L[0], L[2])), Yy = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]];
  function draw(name, { m4, lens: lens2, show, alpha, time, s, at, raw = 0, eye = 0, shadow = true, view }) {
    const id = name.split(":")[0], x = models.get(id);
    if (!x || show <= 1e-3 || alpha <= 4e-3) return;
    const l = LOOK[id];
    shadow = shadow && !l.lit;
    const R = Math.min(s * l.rad, 2.5), c = R < 2.5 ? at : [0, 0, 0], u = { ...x.u, uM: m4, uLens: lens2, uShow: show, uAlpha: alpha, uTime: time, uUp: l.up, uShade: shadow ? 1 : 0, uTexel: 1.35 / size, uDark: l.dark ? 1 : 0, uRaw: raw || (name.endsWith(":raw") ? 1 : 0), uEye: eye, uPic: 0, uMap: 1, uData: 2 };
    for (let i = 0; i < 3; i++) {
      sun[i * 4] = X[i] / R;
      sun[i * 4 + 1] = Yy[i] / R;
      sun[i * 4 + 2] = -L[i] / (R * 1.6);
      sun[i * 4 + 3] = 0;
    }
    sun[12] = -(X[0] * c[0] + X[1] * c[1] + X[2] * c[2]) / R;
    sun[13] = -(Yy[0] * c[0] + Yy[1] * c[1] + Yy[2] * c[2]) / R;
    sun[14] = (L[0] * c[0] + L[1] * c[1] + L[2] * c[2]) / (R * 1.6);
    sun[15] = 1;
    u.uSun = sun;
    x.update?.(time, x.nodes, u, raw);
    u["uNode[0]"] = x.nodes;
    gl.bindVertexArray(x.vao);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, x.table);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, x.pic);
    if (shadow) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, size, size);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.6, 3);
      dark.use(u);
      gl.drawElements(gl.TRIANGLES, x.solid, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.enable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, ...view);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.activeTexture(gl.TEXTURE0);
    main.use(u);
    if (alpha < 0.995) {
      gl.colorMask(false, false, false, false);
      gl.drawElements(gl.TRIANGLES, x.solid, gl.UNSIGNED_INT, 0);
      gl.colorMask(true, true, true, true);
      gl.depthFunc(gl.LEQUAL);
    }
    gl.drawElements(gl.TRIANGLES, x.solid, gl.UNSIGNED_INT, 0);
    gl.depthFunc(gl.LESS);
    if (x.clear) {
      gl.depthMask(false);
      gl.drawElements(gl.TRIANGLES, x.clear, gl.UNSIGNED_INT, x.solid * 4);
      gl.depthMask(true);
    }
    gl.bindVertexArray(null);
  }
  return { load: load2, draw, has: (n) => models.has(n.split(":")[0]), models };
}

// rohith-portfolio-v4/src/js/gl/feather.js
var EYE = { y: 0.845, ax: 0.118, ay: 0.158 };
var TOP = 0.875;
var D = Math.PI / 180;
function rng(seed) {
  return () => {
    seed |= 0;
    seed = seed + 1831565813 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function barbAt(b, t) {
  const k = b.a * b.c, a1 = b.a - k * t;
  const u = Math.abs(k) < 1e-4 ? Math.sin(b.a) * t : (Math.cos(a1) - Math.cos(b.a)) / k;
  const v = Math.abs(k) < 1e-4 ? Math.cos(b.a) * t : (Math.sin(b.a) - Math.sin(a1)) / k;
  return [b.side * u * b.len, b.y + v * b.len];
}
var ring = (x, y) => {
  const ey = (y - EYE.y) / EYE.ay, ex = x / (EYE.ax * (1 - 0.16 * ey));
  return Math.hypot(ex, ey);
};
function makeBarbs(density = 1) {
  const R = rng(5), out = [], j = (a) => (R() - 0.5) * 2 * a, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const loose = Math.round(150 * density), vane = Math.round(330 * density), fan = Math.round(120 * density), wisp = Math.round(34 * density);
  for (const side of [-1, 1]) {
    let lean = 0, left = 0;
    for (let i = 0; i < loose; i++) {
      if (left-- <= 0) {
        left = 2 + Math.floor(R() * 5);
        lean = j(6.5);
      }
      const s = (i + 0.5 + j(0.45)) / loose, y = mix(0.045, 0.72, Math.pow(s, 0.9));
      out.push({ side, y, a: (mix(66, 39, s) + lean + j(2.2)) * D, c: mix(0.3, 0.66, s) + j(0.1), len: mix(0.07, 0.25, sm(0, 0.6, s)) * (1 - 0.2 * sm(0.78, 1, s)) * (1 + j(0.15)), w: 27e-4, kind: 0, r: R() });
    }
    for (let i = 0; i < Math.round(38 * density); i++) out.push({ side, y: mix(0.012, 0.085, R()), a: mix(78, 48, R()) * D, c: 0.2 + j(0.5), len: mix(0.03, 0.075, R()), w: 19e-4, kind: 0, r: R() });
    for (let i = 0; i < wisp * 3; i++) {
      const s = (i + R()) / (wisp * 3);
      out.push({ side, y: mix(0.6, 0.8, s), a: (mix(44, 30, s) + j(6)) * D, c: 0.62 + j(0.18), len: mix(0.265, 0.215, s) * (1 + j(0.16)), w: 24e-4, kind: 0, r: R() });
    }
    const reach = (b, f) => {
      let t = 0;
      b.len = 0.5;
      for (t = 0.02; t < 1; t += 4e-3) {
        const [x, y] = barbAt(b, t);
        if (y > EYE.y - EYE.ay * 1.05 && ring(x, y) > f && t > 0.05) break;
      }
      b.len *= t;
      b.c *= t;
      return b;
    };
    for (let i = 0; i < vane; i++) {
      const s = (i + 0.5 + j(0.3)) / vane;
      out.push(reach({ side, y: mix(0.655, TOP - 6e-3, s), a: (mix(48, 33, s) + j(1.2)) * D, c: 0.55, w: 25e-4, kind: 1, r: R(), len: 0 }, 1.12 + R() * R() * 0.34 + 0.3 * Math.pow(1 - s, 2) * R()));
    }
    for (let i = 0; i < fan; i++) {
      const s = (i + 0.5 + j(0.3)) / fan;
      out.push(reach({ side, y: TOP - 8e-3 * (1 - s), a: Math.max(0.4, mix(34, 0.5, Math.pow(s, 0.86)) + j(0.7)) * D, c: 0.42, w: 24e-4, kind: 1, r: R(), len: 0 }, 1.12 + R() * R() * 0.36));
    }
  }
  return out.sort((a, b) => a.kind - b.kind || a.y - b.y);
}
var colourGLSL = (
  /* glsl */
  `
  vec3 srgb(vec3 c){ return pow(c, vec3(2.2)); }
  // x, y on the feather; t along the barb; f 0..1 light phase; returns display colour (sRGB)
  vec3 plume(vec2 p, float t, float f, float kind){
    vec2 e = vec2(p.x, p.y - ${EYE.y.toFixed(3)}) / vec2(${EYE.ax.toFixed(3)}, ${EYE.ay.toFixed(3)}); e.x /= 1. - .16 * e.y;
    float r = length(e), down = exp(-pow((atan(e.x, -e.y)) / .5, 2.));
    float heart = r / (1. - .42 * down);
    vec3 herl = mix(mix(vec3(.30,.36,.14), vec3(.04,.42,.33), f), mix(vec3(.66,.44,.17), vec3(.05,.56,.52), f), smoothstep(.2, 1., t)); herl = mix(vec3(.62,.60,.50), herl, smoothstep(.03, .17, p.y));
    vec3 rim   = mix(vec3(.42,.47,.16), vec3(.05,.52,.42), f);
    vec3 plum  = mix(vec3(.36,.22,.34), vec3(.20,.26,.42), f);
    vec3 green = mix(vec3(.30,.58,.24), vec3(.05,.58,.46), f);
    vec3 gold  = mix(vec3(.90,.66,.27), vec3(.78,.74,.34), f);
    vec3 bronze= mix(mix(vec3(.45,.20,.12), vec3(.76,.43,.16), smoothstep(.56, .86, r)), mix(vec3(.36,.33,.14), vec3(.66,.54,.19), smoothstep(.56, .86, r)), f);
    vec3 cyan  = mix(vec3(.02,.55,.70), vec3(.05,.72,.66), f) * mix(1.08, .82, smoothstep(.42, .6, r));
    vec3 blue  = mix(vec3(.04,.30,.66), vec3(.05,.42,.76), f);
    vec3 pupil = mix(vec3(.08,.06,.30), vec3(.17,.10,.46), f);
    float w = fwidth(r) + .012;
    vec3 c = kind > .5 ? rim : herl;
    float inEye = step(p.y, 1.2) * step(${(EYE.y - EYE.ay * 1.3).toFixed(3)}, p.y);
    c = mix(c, plum,  inEye * (1. - smoothstep(1.075 - w, 1.075 + w, r)) * kind);
    c = mix(c, green, inEye * (1. - smoothstep(1.02 - w, 1.02 + w, r)) * kind);
    c = mix(c, gold,  inEye * (1. - smoothstep(.93 - w, .93 + w, r)) * kind);
    c = mix(c, bronze,inEye * (1. - smoothstep(.865 - .05, .865 + w, r)) * kind);
    c = mix(c, cyan,  inEye * (1. - smoothstep(.585 - w * 1.6, .585 + w * 1.6, r)) * kind);
    c = mix(c, blue,  inEye * (1. - smoothstep(.40, .50, heart)) * kind);
    c = mix(c, pupil, inEye * (1. - smoothstep(.385 - w * 2., .385 + w * 2., heart)) * kind);
    return c;
  }`
);
var poseGLSL = (
  /* glsl */
  `
  uniform float uTime, uWind, uGrow, uBend;
  // the shaft as a gentle S, and how far it has swayed: returns position, sets the direction it runs in
  vec3 shaft(float y, out vec2 dir){
    float sway = uWind * (sin(uTime * .55 + y * 1.7) * .035 + sin(uTime * .93 + y * 3.1) * .012) * y;
    float a = uBend * (.62 * y * y - .16 * y) + sway * 1.6;            // turn of the shaft at y
    float x = uBend * (.2067 * y * y * y - .08 * y * y) + sway * y * .55;
    dir = vec2(sin(a), cos(a));
    return vec3(x, y - uBend * uBend * .055 * y * y * y, 0.);
  }`
);
var VANE_VS = (
  /* glsl */
  `
      layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=0) in vec2 position; uniform mat4 uM, uLens; out vec2 vP; out vec3 vT; out vec4 vI; out float vG;
      uniform float uThin;
      ${poseGLSL}
      vec2 along(float a0, float c, float t){ float k = a0 * c; float a1 = a0 - k * t; return abs(k) < 1e-4 ? vec2(sin(a0), cos(a0)) * t : vec2(cos(a1) - cos(a0), sin(a0) - sin(a1)) / k; }
      vec4 view(vec4 p){ return uLens * vec4(p.xy, p.z - 3.7320508, 1.); }
      void main(){
        float t = position.x, side = aB.x, y0 = aA.x;
        float born = clamp((uGrow * 1.55 - y0 * .95) / .55, 0., 1.); born = born * born * (3. - 2. * born);            // barbs open from the base upwards
        float a0 = aA.y * mix(.12, 1., born), len = aA.w * born;
        float flutter = uWind * t * t * (sin(uTime * 1.25 + y0 * 21. + aB.w * 6.28) * .030 + sin(uTime * .7 + y0 * 7. + side) * .045);
        a0 += flutter * side;
        vec2 q = along(a0, aA.z, t) * len, dq = normalize(vec2(sin(a0 * (1. - aA.z * t)), cos(a0 * (1. - aA.z * t))));
        q.x *= side; dq.x *= side;
        vec2 dir; vec3 o = shaft(y0, dir); mat2 F = mat2(dir.y, -dir.x, dir.x, dir.y);                                // feather plane to bent plane
        vec2 T = F * dq, N = vec2(-T.y, T.x);
        float w = aB.y * uThin * (aB.z > .5 ? mix(1.05, .55, t) : mix(1., .28, t * t)) * smoothstep(0., .04, born);
        vec3 p = o + vec3(F * q + N * w * position.y, 0.);
        p.z = side * (aB.z > .5 ? .05 : .085) * sin(t * 1.5) * (1. - .55 * smoothstep(.7, .95, y0)) + (aB.w - .5) * .03 * t + flutter * .12;       // the two sides form a shallow V
        vec2 rest = along(aA.y, aA.z, t) * aA.w; rest.x *= side; vP = vec2(rest.x, y0 + rest.y);
        vT = normalize((uM * vec4(T, side * .16, 0.)).xyz); vI = vec4(t, position.y, aB.z, aB.w); vG = born;
        gl_Position = view(uM * vec4(p, 1.));
      }`
);
var VANE_FS = (
  /* glsl */
  `
      in vec2 vP; in vec3 vT; in vec4 vI; in float vG; uniform float uAlpha; uniform vec2 uLight;
      ${colourGLSL}
      void main(){
        float t = vI.x, across = abs(vI.y), kind = vI.z; vec3 T = normalize(vT);
        vec3 L = normalize(vec3(uLight * 1.5, .85)), H = normalize(L + vec3(0., 0., 1.)); float th = dot(T, H), sheen = pow(max(0., 1. - th * th), 7.);
        float phase = clamp(.5 + .62 * dot(T.xy, uLight) + (vI.w - .5) * .7 + .16 * sin(vP.y * 9. + vP.x * 14.), 0., 1.);
        vec3 c = plume(vP, t, phase, kind);
        float hair = kind > .5 ? .5 + .5 * sin(t * 210. + vI.y * 3.4 + vI.w * 40.) : .5 + .5 * sin(t * 150. - across * 7. + vI.w * 40.);   // barbules
        c *= .84 + .22 * hair; c *= .93 + .2 * sheen; c += sheen * sheen * .07; c *= mix(.84, 1.1, vI.w);
        float edge = 1. - smoothstep(.45, 1., across + (kind > .5 ? 0. : .35 * hair));
        float tip = 1. - smoothstep(kind > .5 ? .86 : .78, 1., t) * (kind > .5 ? .8 : .9);
        float a = edge * tip * (kind > .5 ? .92 : .82) * uAlpha * smoothstep(0., .2, vG);
        if (a < .004) discard;
        outColour = vec4(c * a, a);
      }`
);
var STEM_VS = (
  /* glsl */
  `layout(location=0) in vec2 position; uniform mat4 uM, uLens; out vec2 vU; ${poseGLSL}
      vec4 view(vec4 p){ return uLens * vec4(p.xy, p.z - 3.7320508, 1.); }
      void main(){ float y = (position.y + .5) * ${TOP.toFixed(3)}; vU = vec2(position.x * 2., y); vec2 d; vec3 o = shaft(y, d); float w = mix(.0062, .0011, pow(y / ${TOP.toFixed(3)}, .8));
        gl_Position = view(uM * vec4(o + vec3(vec2(d.y, -d.x) * w * position.x * 2., .004), 1.)); }`
);
var STEM_FS = (
  /* glsl */
  `in vec2 vU; uniform float uAlpha, uGrow;
      void main(){ float x = abs(vU.x), a = (1. - smoothstep(.55, 1., x)) * uAlpha * step(vU.y, uGrow * 1.25 * ${TOP.toFixed(3)}) * (1. - smoothstep(.80, .87, vU.y)); vec3 c = mix(vec3(.93,.88,.74), vec3(.55,.42,.22), smoothstep(-.6, 1., vU.x)); c = mix(c, vec3(.42,.40,.20), smoothstep(.35, .8, vU.y)); outColour = vec4(c * a, a); }`
);
function makeFeather(gl, { density = 1, segs = 20 } = {}) {
  const barbs = makeBarbs(density), n = barbs.length, vane = program(gl, VANE_VS, VANE_FS), stem = program(gl, STEM_VS, STEM_FS);
  const strip = (k, w, y0, y1) => {
    const p = new Float32Array((k + 1) * 4), idx = [];
    for (let i = 0; i <= k; i++) {
      const t = y0 + (y1 - y0) * i / k;
      p.set(w ? [-0.5, t, 0.5, t] : [t, -1, t, 1], i * 4);
      if (i < k) {
        const j = i * 2;
        idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
      }
    }
    return [p, new Uint16Array(idx)];
  };
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4);
  barbs.forEach((b, i) => {
    A.set([b.y, b.a, b.c, b.len], i * 4);
    B.set([b.side, b.w, b.kind, b.r], i * 4);
  });
  const vao = (parts2, [p, idx]) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    buffer(gl, p);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    parts2.forEach((d, i) => {
      buffer(gl, d);
      gl.enableVertexAttribArray(i + 1);
      gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(i + 1, 1);
    });
    buffer(gl, idx, gl.ELEMENT_ARRAY_BUFFER);
    gl.bindVertexArray(null);
    return [v, idx.length];
  };
  const [v1, n1] = vao([A, B], strip(segs, false, 0, 1)), [v2, n2] = vao([], strip(90, true, -0.5, 0.5));
  const u = { uTime: 0, uWind: 1, uGrow: 1, uBend: 1, uAlpha: 1, uLight: [0.25, 0.35], uThin: 1 };
  return {
    u,
    barbs,
    ready: () => vane.ready() && stem.ready(),
    eye: (bend = 1) => {
      const y = EYE.y;
      return [bend * (0.2067 * y ** 3 - 0.08 * y * y), y - bend * bend * 0.055 * y ** 3];
    },
    // where the eye sits when there is no wind
    draw(m, lens2) {
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      vane.use({ ...u, uM: m, uLens: lens2 });
      gl.bindVertexArray(v1);
      gl.drawElementsInstanced(gl.TRIANGLES, n1, gl.UNSIGNED_SHORT, 0, n);
      stem.use({ ...u, uM: m, uLens: lens2 });
      gl.bindVertexArray(v2);
      gl.drawElements(gl.TRIANGLES, n2, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    }
  };
}

// rohith-portfolio-v4/src/js/gl/stage.js
var box = (name) => LOOK[name].box;
var TMP = mat();
var ss = (x, a, b) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function fit(name, turn2, hw, hh, how = "contain") {
  compose(TMP, turn2);
  const [ex, ey] = spread(TMP, ...box(name));
  return how === "cover" ? Math.max(hw / ex, hh / ey) : how === "width" ? hw / ex : how === "height" ? hh / ey : Math.min(hw / ex, hh / ey);
}
function makeStage(canvas2, { base, lite = false, dpr = 1.75, feather: fo = {} } = {}) {
  const gl = canvas2.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false });
  if (!gl) return null;
  const cloud = makeSolid(gl, { base, lite }), feather = makeFeather(gl, { density: lite ? 0.62 : 1, segs: lite ? 14 : 22, ...fo });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  gl.disable(gl.CULL_FACE);
  const A = mat(), F = mat(), LC = mat(), LF = mat();
  let W2 = 0, H2 = 0, ratio = 1, share = 1, clean = true, lost = false;
  canvas2.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    canvas2.dispatchEvent(new Event("stage-lost"));
  });
  const resize = (w, h, d = Math.min(devicePixelRatio || 1, dpr)) => {
    if (w === W2 && h === H2 && d === ratio) return;
    W2 = w;
    H2 = h;
    ratio = d;
    canvas2.style.height = h + "px";
    canvas2.width = Math.round(w * d);
    canvas2.height = Math.round(h * d);
    gl.viewport(0, 0, canvas2.width, canvas2.height);
  };
  function draw(c, f, time) {
    if (lost) return;
    const dc = c && c.alpha > 4e-3 && c.show > 2e-3 && (cloud.has(c.a) || cloud.has(c.b)), df = f && f.alpha > 4e-3 && f.grow > 1e-3;
    if (!dc && !df) {
      if (!clean) {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        clean = true;
      }
      return;
    }
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    clean = false;
    const aspect = W2 / H2;
    if (dc) {
      lens(LC, aspect, c.ox, c.oy);
      const view = [canvas2.width, canvas2.height], one = (name, p, show, extra) => {
        compose(A, p);
        cloud.draw(name, { m4: A, lens: LC, show, alpha: c.alpha, time, s: p.s, at: [p.x || 0, p.y || 0, p.z || 0], shadow: share > 0.75, view, eye: c.eye || 0, ...extra });
      }, sa = c.a.split(":")[0], sb = c.b.split(":")[0], m = c.mix;
      if (sa === sb) one(sa, c.pa, c.show, { raw: (c.a.endsWith(":raw") ? 1 - m : 0) + (c.b.endsWith(":raw") ? m : 0) });
      else {
        const la = LOOK[c.a], lb = LOOK[c.b], turn2 = (p, l, r, k) => ({ ...p, [l.spin]: (p[l.spin] || 0) + r, s: p.s * k });
        if (m < 0.7) one(sa, turn2(c.pa, la, 1.25 * m * m, 1 - 0.3 * m), c.show * (1 - ss(m, 0.02, 0.66)));
        if (m > 0.3) one(sb, turn2(c.pb, lb, -1.25 * (1 - m) * (1 - m), 0.7 + 0.3 * m), c.show * ss(m, 0.34, 0.98));
      }
    }
    if (df) {
      compose(F, f.pose);
      lens(LF, aspect, f.ox, f.oy);
      const u = feather.u;
      u.uTime = time;
      u.uWind = f.wind ?? 1;
      u.uGrow = f.grow;
      u.uBend = f.bend ?? 1;
      u.uAlpha = f.alpha;
      u.uLight = f.light || u.uLight;
      u.uThin = f.thin ?? 1;
      feather.draw(F, LF);
    }
  }
  return { gl, canvas: canvas2, cloud, feather, resize, draw, get aspect() {
    return W2 / H2;
  }, get size() {
    return [W2, H2, ratio];
  }, setShare: (v) => {
    share = v;
  }, get share() {
    return share;
  } };
}

// rohith-portfolio-v4/src/js/gl/director.js
var clamp2 = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
var lerp2 = (a, b, t) => a + (b - a) * t;
var ease = (t) => t * t * (3 - 2 * t);
var span = (x, a, b) => clamp2((x - a) / (b - a));
var inOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
var KEYS = ["x", "y", "z", "rx", "ry", "rz", "px", "py", "pz"];
function mixPose(p, q, t) {
  const o = { s: p.s * Math.pow(q.s / p.s, t), dot: lerp2(p.dot ?? 1, q.dot ?? 1, t) };
  for (const k of KEYS) o[k] = lerp2(p[k] || 0, q[k] || 0, t);
  return o;
}
var CIRCLE = [0.0818, -0.35, 0.05];
var TMP2 = mat();
var num = (cs, k, d) => {
  const v = parseFloat(cs.getPropertyValue(k));
  return Number.isFinite(v) ? v : d;
};
function makeDirector(stage2, { calm = false, onBroken = () => {
} } = {}) {
  let stops = [], plumes = [], flight = null, W2 = 1, H2 = 1, last = null, from = null, t0 = 0, dur = 0, forced = null, waiting = null, gate = 1, clock = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0, nx: 0, ny: 0 }, drag = { rx: 0, ry: 0, vx: 0, vy: 0, on: false }, born = /* @__PURE__ */ new Map();
  const pageTop = (el, y) => el.getBoundingClientRect().top + y;
  function refresh(y = window.scrollY) {
    [W2, H2] = [document.documentElement.clientWidth, window.innerHeight];
    for (const s of stops) {
      const cs = getComputedStyle(s.slot), l = LOOK[s.name];
      s.turn = { rx: num(cs, "--rx", l.rx || 0), ry: num(cs, "--ry", l.ry || 0), rz: num(cs, "--rz", l.rz || 0) };
      s.how = cs.getPropertyValue("--fit").trim() || "contain";
      s.zoom = num(cs, "--zoom", 1);
      s.dot = num(cs, "--dot", 1);
      s.top = pageTop(s.el, y);
      s.bottom = s.top + s.el.offsetHeight;
      s.pin = !!s.sticky && getComputedStyle(s.sticky).position === "sticky";
    }
    for (const p of plumes) {
      const cs = getComputedStyle(p.slot);
      p.turn = { rx: num(cs, "--rx", 0), ry: num(cs, "--ry", 0), rz: num(cs, "--rz", 0) };
      p.zoom = num(cs, "--zoom", 1);
      p.fade = num(cs, "--fade", 1);
      p.wind = num(cs, "--wind", 1);
      p.drop = num(cs, "--drop", 0);
      p.top = pageTop(p.el, y);
      p.bottom = p.top + p.el.offsetHeight;
    }
    if (flight) {
      flight.top = pageTop(flight.el, y);
      flight.bottom = flight.top + flight.el.offsetHeight;
    }
    stops.forEach((s, i) => {
      const n = stops[i + 1];
      s.next = !!n && n.top - s.bottom < H2 * 0.4;
      if (n) n.prev = s.next;
    });
    if (stops[0]) stops[0].prev = false;
  }
  function scan(root) {
    stops = [...root.querySelectorAll("[data-stop]")].map((el) => {
      const slot = el.querySelector("[data-scene]");
      return { el, slot, name: slot.dataset.scene, sticky: slot.closest("[data-pin]"), prev: false, next: false, mixer: null };
    });
    plumes = [...root.querySelectorAll("[data-plume]")].map((slot) => ({ slot, el: slot.closest("section, footer, header") || slot }));
    const f = root.querySelector("[data-flight]");
    flight = f && plumes.length ? { el: f } : null;
    forced = waiting = null;
    refresh();
    load2();
  }
  let queue = Promise.resolve(), nearest = "", round = 0;
  const jobs = /* @__PURE__ */ new Map(), broken = /* @__PURE__ */ new Set(), later = (ms) => new Promise((r) => setTimeout(r, ms));
  function want(name) {
    const n = name.split(":")[0];
    if (jobs.has(n)) return jobs.get(n);
    const get = () => stage2.cloud.load(n), first2 = queue.then(get);
    queue = first2.catch(() => 0);
    const job = first2.catch(() => later(1500).then(get)).catch(() => later(5e3).then(get)).then(() => {
      born.set(n, clock);
      return true;
    }, () => {
      broken.add(n);
      onBroken(n);
      return false;
    });
    jobs.set(n, job);
    return job;
  }
  function load2() {
    const y = window.scrollY, near = [...stops].sort((a, b) => Math.abs(a.top - y) - Math.abs(b.top - y)).slice(0, 2), s = near[0];
    nearest = s && s.top < y + H2 && s.bottom > y ? s.name : "";
    near.forEach((x) => want(x.name));
  }
  const here = (name) => {
    const b = born.get(name.split(":")[0]);
    return b === void 0 ? 0 : calm ? 1 : ease(span(clock - b, 0, 0.9));
  };
  function rect(s, y, rest) {
    const r = s.slot.getBoundingClientRect();
    let top = r.top;
    if (rest && s.pin) top += -Math.max(0, s.top - y) + Math.max(0, y + H2 - s.bottom);
    return { ox: (r.left + r.width / 2) / W2 * 2 - 1, oy: 1 - (top + r.height / 2) / H2 * 2, hw: r.width / H2, hh: r.height / H2 };
  }
  function pose(s, r) {
    const live2 = calm ? 0 : 1, turn2 = { rx: s.turn.rx + live2 * (-mouse.y * 0.05 + Math.sin(clock * 0.21) * 0.012) + drag.rx, ry: s.turn.ry + live2 * (mouse.x * 0.085 + Math.sin(clock * 0.16) * 0.045) + drag.ry, rz: s.turn.rz };
    return { ...turn2, s: fit(s.name, s.turn, r.hw, r.hh, s.how) * s.zoom, dot: s.dot };
  }
  const plumePose = (p, r) => {
    const e = stage2.feather.eye(1), turn2 = { rx: p.turn.rx - (calm ? 0 : mouse.y * 0.1), ry: p.turn.ry + (calm ? 0 : mouse.x * 0.16), rz: p.turn.rz }, s = r.hh * 2 * p.zoom;
    compose(TMP2, { ...turn2, s });
    const dx = e[0], dy = e[1] - 0.5;
    return { ...turn2, s, px: e[0], py: e[1], x: TMP2[0] * dx + TMP2[4] * dy, y: TMP2[1] * dx + TMP2[5] * dy, z: TMP2[2] * dx + TMP2[6] * dy };
  };
  const sink = (p, y) => p.drop ? p.drop * H2 * inOut(span(y, H2 * 0.1, H2 * 0.72)) : 0;
  function live(y) {
    let c = null, f = null;
    const S = { c: null, f: null };
    const p = flight ? span(y, flight.top, flight.bottom - H2) : 0, inFlight = flight && y > flight.top - 1 && p < 1;
    if (forced) {
      const s = forced, r = rect(s, y, false), k = here(s.name);
      if (k) c = { a: s.name, b: s.name, pa: pose(s, r), mix: 0, show: k, alpha: 1, ox: r.ox, oy: r.oy };
      if (c) c.pb = c.pa;
    } else {
      let i = -1, t = 0;
      for (let j = 0; j < stops.length; j++) {
        const s = stops[j], first2 = s.top <= H2 * 0.3, k = first2 ? 1 : span(y + H2 * 0.92 - s.top, 0, H2 * 0.66);
        if (k > 0) {
          i = j;
          t = k;
        }
      }
      if (i >= 0 && !inFlight) {
        const B = stops[i], A = B.prev && t < 1 ? stops[i - 1] : null, out = B.next ? 1 : ease(span(B.bottom - y, H2 * 0.06, H2 * 0.6)), rb = rect(B, y, !!A || B.next || flight && i === 0), kb = here(B.name);
        want(B.name);
        if (stops[i + 1]) want(stops[i + 1].name);
        const lit = flight && i === 0 && y >= flight.bottom - H2 ? 1 : t;
        if (A && here(A.name) && kb) {
          const ra = rect(A, y, true), m = ease(t);
          c = { a: A.name, b: B.name, pa: pose(A, ra), pb: pose(B, rb), mix: m, show: lerp2(here(A.name), kb, m) * out, alpha: A.pin ? 1 : 1 - 0.66 * Math.sin(Math.PI * m), ox: lerp2(ra.ox, rb.ox, m), oy: lerp2(ra.oy, rb.oy, m) };
        } else if (A && here(A.name)) {
          const ra = rect(A, y, true);
          c = { a: A.name, b: A.name, pa: pose(A, ra), mix: 0, show: 1 - ease(t), alpha: 1, ox: ra.ox, oy: ra.oy };
          c.pb = c.pa;
        } else if (kb) {
          c = { a: B.name, b: B.name, pa: pose(B, rb), mix: 0, show: ease(lit) * kb * out, alpha: 1, ox: rb.ox, oy: rb.oy };
          c.pb = c.pa;
          if (B.mixer) {
            const x = B.mixer();
            c.a = x.a;
            c.b = x.b;
            c.mix = x.mix;
            c.fly = x.fly ?? 0;
          }
        }
      }
    }
    if (!inFlight) for (const q of plumes) {
      const next = flight && q === plumes[0], a = (q.top <= H2 * 0.3 ? 1 : span(y + H2 * 0.95 - q.top, 0, H2 * 0.5)) * (next ? y < flight.top ? 1 : 0 : span(q.bottom - y, H2 * 0.05, H2 * 0.55));
      if (a <= 0) continue;
      const r = q.slot.getBoundingClientRect(), up = next ? y + sink(q, y) : 0;
      f = { pose: plumePose(q, { hh: r.height / H2 }), alpha: ease(a) * q.fade, ox: (r.left + r.width / 2) / W2 * 2 - 1, oy: 1 - (r.top + up + r.height / 2) / H2 * 2, grow: 1, bend: 1, wind: q.wind };
    }
    if (inFlight) {
      const q = plumes[0], r = q.slot.getBoundingClientRect(), P = plumePose(q, { hh: r.height / H2 }), k = inOut(span(p, 0, 0.47)), ox = (r.left + r.width / 2) / W2 * 2 - 1, oy = 1 - (r.top + y + sink(q, y) + r.height / 2) / H2 * 2;
      const E = { px: P.px, py: P.py, s: 21, rx: 0, ry: 0, rz: P.rz * 0.4 };
      f = { pose: mixPose(P, E, k), ox: lerp2(ox, 0, k), oy: lerp2(oy, 0, k), alpha: lerp2(q.fade, 1, k) * (1 - span(p, 0.47, 0.56)), grow: 1, bend: 1, wind: q.wind * (1 - k) };
      const s = stops[0];
      want(s.name);
      if (stops[1]) want(stops[1].name);
      if (s && here(s.name) && p > 0.42) {
        const rs2 = rect(s, y, true), end = pose(s, rs2), g = span(p, 0.5, 1), z = inOut(g), tilt = ease(span(g, 0.3, 1));
        compose(TMP2, { ...end });
        const at = [0, 1, 2].map((i) => TMP2[i] * CIRCLE[0] + TMP2[4 + i] * CIRCLE[1] + TMP2[8 + i] * CIRCLE[2]);
        c = { a: s.name, b: s.name, pa: { rx: end.rx * tilt, ry: end.ry * tilt, rz: end.rz * tilt, s: 15.5 * Math.pow(end.s / 15.5, z), x: at[0] * z, y: at[1] * z, z: at[2] * z, px: CIRCLE[0], py: CIRCLE[1], pz: CIRCLE[2], dot: lerp2(1.6, end.dot, ease(span(g, 0, 0.4))) }, mix: 0, show: 1, alpha: here(s.name) * span(p, 0.44, 0.5), eye: 1 - span(g, 0.06, 0.5), ox: rs2.ox * z, oy: rs2.oy * z };
        c.pb = c.pa;
      }
    }
    if (c) {
      c.touch = calm || mouse.on < 0.01 ? null : [mouse.nx, mouse.ny, W2 / H2, mouse.on];
      S.c = c;
    }
    S.f = f;
    return S;
  }
  function blend(X, Y2, t) {
    const S = { c: null, f: null }, x = X.c && X.c.show * X.c.alpha > 0.02 ? X.c : null, y = Y2.c && Y2.c.show * Y2.c.alpha > 2e-3 ? Y2.c : null, e = inOut(t);
    const one = (c) => {
      const far = c.mix > 0.5;
      return { n: far ? c.b : c.a, p: far ? c.pb : c.pa };
    };
    if (x && y) {
      const a = one(x), b = one(y), move = { ox: lerp2(x.ox, y.ox, e), oy: lerp2(x.oy, y.oy, e), show: lerp2(x.show, y.show, e), alpha: lerp2(x.alpha, y.alpha, e), touch: y.touch };
      if (a.n === b.n) {
        const p = mixPose(a.p, b.p, e);
        S.c = { a: a.n, b: a.n, pa: p, pb: p, mix: 0, ...move };
      } else S.c = { a: a.n, b: b.n, pa: a.p, pb: b.p, mix: e, ...move };
    } else if (y) S.c = { ...y, show: y.show * ease(span(t, 0.15, 1)) };
    else if (x) S.c = { ...x, show: x.show * (1 - ease(span(t, 0, 0.7))) };
    const f = X.f && X.f.alpha > 0.02 ? X.f : null, g = Y2.f && Y2.f.alpha > 2e-3 ? Y2.f : null;
    if (f && g) S.f = { ...g, pose: mixPose(f.pose, g.pose, e), ox: lerp2(f.ox, g.ox, e), oy: lerp2(f.oy, g.oy, e), alpha: lerp2(f.alpha, g.alpha, e), wind: lerp2(f.wind ?? 1, g.wind ?? 1, e) };
    else if (g) S.f = { ...g, grow: ease(t), alpha: g.alpha * span(t, 0.05, 0.4) };
    else if (f) S.f = { ...f, alpha: f.alpha * (1 - ease(span(t, 0, 0.6))) };
    return S;
  }
  const api = {
    scan,
    refresh,
    want,
    broken,
    get nearest() {
      return forced ? forced.name : nearest;
    },
    gate: (v) => {
      gate = v;
    },
    get last() {
      return last;
    },
    get size() {
      return [W2, H2];
    },
    stop: (i) => stops[i],
    find: (el) => stops.find((s) => s.el === el || s.slot === el),
    // hold the present picture, then let it travel into whatever the page asks for next
    hold() {
      round++;
      from = last && { c: last.c && { ...last.c }, f: last.f && { ...last.f } };
      t0 = Infinity;
      dur = 1;
    },
    release(ms = 1e3) {
      t0 = clock;
      dur = ms / 1e3;
      if (calm) from = null;
    },
    // show one data set in a slot, no matter where the page stands (used by the project list)
    peek(name, slot) {
      const go = (n) => {
        const cs = getComputedStyle(slot), l = LOOK[n], job = want(n);
        api.hold();
        const mine = round;
        forced = { name: n, slot, el: slot, turn: { rx: l.rx || 0, ry: l.ry || 0, rz: l.rz || 0 }, how: cs.getPropertyValue("--fit").trim() || "contain", zoom: num(cs, "--zoom", 1), dot: 1 };
        if (stage2.cloud.has(n)) api.release(950);
        else Promise.race([job, later(1200)]).then(() => {
          if (mine === round) api.release(950);
        });
      };
      if (!name) {
        api.hold();
        forced = waiting = null;
        api.release(700);
        return;
      }
      if (forced && forced.name === name) {
        waiting = null;
        return;
      }
      if (from && t0 !== Infinity && clock - t0 < dur * 0.85) {
        waiting = { go, name };
        dur = Math.min(dur, clock - t0 + 0.22);
      } else go(name);
    },
    pointer(x, y, on) {
      mouse.tx = x / W2 * 2 - 1;
      mouse.ty = 1 - y / H2 * 2;
      mouse.want = on ? 1 : 0;
    },
    drag(dx, dy) {
      drag.vy = dx / W2 * 3.2;
      drag.vx = dy / H2 * 1.6;
      drag.ry = clamp2(drag.ry + drag.vy, -1.4, 1.4);
      drag.rx = clamp2(drag.rx + drag.vx, -0.5, 0.5);
      drag.on = true;
    },
    drop() {
      drag.on = false;
    },
    frame(now, y) {
      const dt = Math.min(0.05, now - clock || 0.016);
      clock = now;
      const k = 1 - Math.exp(-dt * 5);
      mouse.x += (mouse.tx - mouse.x) * k;
      mouse.y += (mouse.ty - mouse.y) * k;
      mouse.on += (mouse.want - mouse.on) * k;
      const q = 1 - Math.exp(-dt * 14);
      mouse.nx += (mouse.tx - mouse.nx) * q;
      mouse.ny += (mouse.ty - mouse.ny) * q;
      if (!drag.on) {
        drag.ry += drag.vy;
        drag.rx += drag.vx;
        drag.vy *= 0.94;
        drag.vx *= 0.9;
        const b = Math.exp(-dt * 0.55);
        drag.ry *= b;
        drag.rx *= Math.exp(-dt * 1.4);
      }
      let S = live(y);
      if (from) {
        const t = t0 === Infinity ? 0 : span(now - t0, 0, dur);
        S = t0 === Infinity ? from : t < 1 ? blend(from, S, t) : S;
        if (t >= 1) {
          from = null;
          if (waiting) {
            const w = waiting;
            waiting = null;
            w.go(w.name);
          }
        }
      }
      last = S;
      const f = S.f && gate < 1 ? { ...S.f, grow: S.f.grow * gate } : S.f;
      if (f) f.light = [0.25 + mouse.x * 0.55, 0.35 + mouse.y * 0.45];
      stage2.draw(S.c, f, now);
      return !!(S.c || S.f);
    }
  };
  return api;
}

// rohith-portfolio-v4/src/js/router.js
var pages = /* @__PURE__ */ new Map();
var parser = new DOMParser();
var key = (u) => u.pathname + u.search;
function fetchPage(u) {
  const k = key(u);
  if (!pages.has(k)) {
    const p = fetch(k, { credentials: "same-origin" }).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    });
    p.catch(() => pages.delete(k));
    pages.set(k, p);
  }
  return pages.get(k);
}
function makeRouter({ leave, enter, scrollTo, y, warm: ready = () => {
} }) {
  let busy = false, next = null, now = new URL(location.href), tick = history.state?.n ?? 0;
  history.scrollRestoration = "manual";
  if (history.state?.n === void 0) history.replaceState({ n: 0, y: 0 }, "");
  const inside = (a) => {
    if (!a || a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin) return null;
    const u = new URL(a.href);
    return /\.\w{2,5}$/.test(u.pathname) && !u.pathname.endsWith(".html") ? null : u;
  };
  const save = () => history.replaceState({ ...history.state, y: Math.round(y()) }, "");
  async function go(u, { push = true, top = null, from = null } = {}) {
    if (busy) {
      next = [u, { push, top, from }];
      return;
    }
    busy = true;
    if (push) save();
    try {
      const page = fetchPage(u);
      page.then(ready, () => 0);
      await leave(from);
      const html2 = await page, doc = parser.parseFromString(html2, "text/html"), main = doc.querySelector("main");
      if (!main) throw new Error("no main");
      if (push) history.pushState({ n: ++tick, y: 0 }, "", u.pathname + u.search + u.hash);
      now = new URL(location.href);
      document.title = doc.title;
      for (const s of ["meta[name=description]", "link[rel=canonical]"]) {
        const a = document.head.querySelector(s), b = doc.head.querySelector(s);
        if (a && b) {
          for (const n of ["content", "href"]) if (b.hasAttribute(n)) a.setAttribute(n, b.getAttribute(n));
        }
      }
      document.querySelector("main").replaceWith(document.adoptNode(main));
      document.body.dataset.page = doc.body.dataset.page;
      document.body.className = doc.body.className;
      await enter({ hash: u.hash, top });
    } catch (e) {
      location.href = u.href;
      return;
    }
    busy = false;
    if (next) {
      const n = next;
      next = null;
      go(...n);
    }
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]"), u = inside(a);
    if (!u) return;
    e.preventDefault();
    if (key(u) === key(new URL(location.href))) {
      if (u.hash !== location.hash) {
        save();
        history.pushState({ n: ++tick, y: 0 }, "", u.href);
      }
      now = new URL(location.href);
      scrollTo(u.hash, a);
    } else go(u, { from: a });
  });
  addEventListener("popstate", (e) => {
    const u = new URL(location.href), top = e.state?.y ?? 0;
    tick = e.state?.n ?? tick;
    if (key(u) === key(now)) {
      now = u;
      scrollTo(top);
    } else go(u, { push: false, top });
  });
  const warm = (e) => {
    const u = inside(e.target.closest?.("a[href]"));
    if (u && key(u) !== key(new URL(location.href)) && !navigator.connection?.saveData) fetchPage(u).then(e.type === "touchstart" || e.pointerType === "touch" ? void 0 : ready).catch(() => 0);
  };
  for (const t of ["pointerover", "focusin", "touchstart"]) document.addEventListener(t, warm, { passive: true });
  addEventListener("pagehide", save);
  return { go: (href, o) => go(new URL(href, location.href), o), save, get busy() {
    return busy;
  } };
}

// rohith-portfolio-v4/src/js/reveal.js
function makeReveals({ still: still2 }) {
  let io = null;
  const show = (el) => el.classList.add("r-in");
  return {
    scan(root) {
      io?.disconnect();
      const list = [...root.querySelectorAll("[data-r]:not(.r-in)")];
      if (still2 || !("IntersectionObserver" in window)) {
        list.forEach(show);
        return;
      }
      io = new IntersectionObserver((es) => {
        for (const e of es) if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
          show(e.target);
          io.unobserve(e.target);
        }
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
      list.forEach((el) => io.observe(el));
    }
  };
}
function makeChapters() {
  let list = [], H2 = 1, near = 0.74, flight = 0, fly2 = null, flyTop = 0, flyOn = false;
  const refresh = (y) => {
    H2 = window.innerHeight;
    near = window.innerWidth < 861 ? 0.82 : 0.74;
    const f = fly2 = document.querySelector("[data-flight]"), r0 = f?.getBoundingClientRect();
    flight = f ? r0.bottom + y - H2 : -1;
    flyTop = f ? r0.top + y : 0;
    for (const c of list) {
      const r = c.el.getBoundingClientRect();
      c.top = r.top + y;
      c.bottom = r.bottom + y;
      c.pin = !!c.sticky && getComputedStyle(c.sticky).position === "sticky";
    }
  };
  return {
    scan(root, y) {
      list = [...root.querySelectorAll("[data-chapter]")].map((el, i) => ({ el, sticky: el.querySelector("[data-pin]"), on: false, past: false, first: i === 0 }));
      refresh(y);
      this.frame(y);
    },
    refresh,
    frame(y) {
      if (fly2) {
        const p = (y - flyTop) / Math.max(1, flight - flyTop), on = p > 0.325 && p < 0.535;
        if (on !== flyOn) {
          flyOn = on;
          fly2.classList.toggle("on", on);
        }
      }
      for (const c of list) {
        const from = c.first && flight > 0 && c.pin ? flight - H2 * 0.14 : c.top - H2 * (c.pin ? 0.3 : near), on = y > from && y < c.bottom - H2 * (c.pin ? 0.62 : 0.1), past = y >= c.bottom - H2 * (c.pin ? 0.62 : 0.1);
        if (on !== c.on || past !== c.past) {
          c.on = on;
          c.past = past;
          c.el.classList.toggle("on", on);
          c.el.classList.toggle("past", past);
          if (on) c.el.classList.add("seen");
        }
      }
    }
  };
}
function makeNav({ still: still2 }) {
  const bar = document.querySelector("[data-bar]"), links = [...bar.querySelectorAll("a[href]")];
  let dark = [], marks = [], last = 0, up = 0, hidden = false, isDark = false, cur = "";
  const refresh = (y) => {
    dark = [...document.querySelectorAll("[data-dark]")].map((el) => {
      const r = el.getBoundingClientRect();
      return [r.top + y, r.bottom + y];
    });
    marks = [...document.querySelectorAll("[data-nav]")].map((el) => [el.getBoundingClientRect().top + y, el.dataset.nav]);
  };
  const mark = () => {
    for (const a of links) {
      const at = a.getAttribute("href"), page = at === location.pathname || at === "/work/" && location.pathname.startsWith("/work/"), here = page || cur && at === cur;
      here ? a.setAttribute("aria-current", page ? "page" : "true") : a.removeAttribute("aria-current");
    }
  };
  bar.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) {
      hidden = false;
      up = 0;
      bar.classList.remove("hidden");
    }
  });
  return {
    refresh,
    mark,
    show() {
      hidden = false;
      up = 0;
      bar.classList.remove("hidden");
    },
    frame(y, H2) {
      const d = y - last;
      last = y;
      if (Math.abs(d) < 300) {
        up = d < 0 ? up - d : 0;
        const h = y > H2 * 0.8 && d > 0 ? true : up > 60 || y < H2 * 0.5 ? false : hidden;
        if (h !== hidden && !bar.contains(document.activeElement)) {
          hidden = h;
          bar.classList.toggle("hidden", h && !still2);
        }
      } else {
        hidden = false;
        bar.classList.remove("hidden");
      }
      bar.classList.toggle("off-top", y > 24);
      const k = dark.some(([a, b]) => y + 34 > a && y + 34 < b);
      if (k !== isDark) {
        isDark = k;
        bar.classList.toggle("on-dark", k);
      }
      let c = "";
      for (const [t, h] of marks) if (y + H2 * 0.4 > t) c = h;
      if (c !== cur) {
        cur = c;
        mark();
      }
    }
  };
}

// rohith-portfolio-v4/src/js/parts/index.js
var load = { risk: () => import("./risk-BJGP7CYJ.js"), trace: () => import("./trace-2CBNBLUU.js"), wall: () => import("./wall-FS3DPAC5.js"), clean: () => import("./clean-ZJHUZACP.js"), compare: () => import("./compare-QOGK2ISL.js"), summers: () => import("./summers-FCN3LYRB.js"), turn: () => import("./turn-C7XYJ3CU.js"), months: () => import("./months-REFHBFXD.js"), hover: () => import("./hover-NKOINKUC.js"), skills: () => import("./skills-OLXPFPWX.js"), viewer: () => import("./viewer-GXNHSIFK.js"), sheets: () => import("./sheets-PO35LCYP.js") };
function makeParts(ctx) {
  let undo = [], io = null, gen = 0;
  return {
    scan(root) {
      const g = ++gen;
      undo.forEach((f) => f && f());
      undo = [];
      io?.disconnect();
      const list = [...root.querySelectorAll("[data-part]")];
      const start2 = async (el) => {
        const name = el.dataset.part;
        try {
          const m = await load[name]();
          if (g !== gen) return;
          const f = await m.default(el, ctx);
          if (typeof f === "function") g === gen ? undo.push(f) : f();
          el.dataset.live = "";
        } catch (e) {
          console.error(name, e);
        }
      };
      io = new IntersectionObserver((es) => {
        for (const e of es) if (e.isIntersecting) {
          io.unobserve(e.target);
          start2(e.target);
        }
      }, { rootMargin: "700px 0px" });
      list.forEach((el) => io.observe(el));
    }
  };
}

// rohith-portfolio-v4/src/js/zoom.js
function makeZoom({ still: still2, lenis: lenis2 }) {
  const box2 = document.querySelector("dialog[data-zoombox]");
  if (!box2) return;
  const fig = box2.querySelector("figure"), cap = box2.querySelector("figcaption"), [prev, next] = box2.querySelectorAll("[data-go]");
  let list = [], at = 0, from = null;
  const show = (i) => {
    at = (i + list.length) % list.length;
    const a = list[at], old = fig.querySelector("img"), m = new Image();
    m.alt = a.querySelector("img")?.alt || a.dataset.cap || "";
    m.width = +a.dataset.w;
    m.height = +a.dataset.h;
    m.src = a.href;
    m.className = "zoom-img";
    old ? old.replaceWith(m) : fig.prepend(m);
    cap.textContent = a.dataset.cap || "";
  };
  const morph = (el, img, f) => {
    if (still2 || !document.startViewTransition || !el) return f();
    el.style.viewTransitionName = "zoomed";
    const t = document.startViewTransition(() => {
      el.style.viewTransitionName = "";
      f();
      const m = img();
      if (m) m.style.viewTransitionName = "zoomed";
    });
    t.finished.finally(() => {
      const m = img();
      if (m) m.style.viewTransitionName = "";
    });
  };
  const thumb = () => {
    const m = list[at]?.querySelector("img"), r = m?.getBoundingClientRect();
    return m && r.bottom > 0 && r.top < innerHeight ? m : null;
  };
  document.addEventListener("click", (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest("a[data-zoom]");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    from = a;
    list = a.dataset.zoom ? [...document.querySelectorAll(`a[data-zoom="${a.dataset.zoom}"]`)].filter((x) => x.offsetParent) : [a];
    prev.hidden = next.hidden = list.length < 2;
    morph(a.querySelector("img"), () => fig.querySelector("img"), () => {
      show(list.indexOf(a));
      box2.showModal();
      lenis2?.stop();
    });
  }, true);
  const close = () => {
    const t = thumb(), m = fig.querySelector("img");
    if (still2 || !document.startViewTransition || !t || !m) {
      box2.close();
      return;
    }
    m.style.viewTransitionName = "zoomed";
    const v = document.startViewTransition(() => {
      m.style.viewTransitionName = "";
      t.style.viewTransitionName = "zoomed";
      box2.close();
    });
    v.finished.finally(() => {
      t.style.viewTransitionName = "";
    });
  };
  box2.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  box2.addEventListener("close", () => {
    lenis2?.start();
    (list[at] || from)?.focus({ preventScroll: true });
  });
  box2.addEventListener("click", (e) => {
    if (!e.target.closest("button, figcaption, img")) close();
  });
  box2.querySelector("[data-close]").addEventListener("click", close);
  prev.addEventListener("click", () => show(at - 1));
  next.addEventListener("click", () => show(at + 1));
  box2.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && list.length > 1) show(at - 1);
    if (e.key === "ArrowRight" && list.length > 1) show(at + 1);
  });
}

// rohith-portfolio-v4/src/js/app.js
var html = document.documentElement;
var body = document.body;
var still = html.classList.contains("still");
var touch = matchMedia("(hover: none)").matches;
var small = Math.min(innerWidth, screen.width) < 760 || touch && Math.min(screen.width, screen.height) < 500;
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
var frame = () => new Promise((r) => requestAnimationFrame(() => r()));
var lenis = still ? null : new Lenis({ lerp: 0.115, wheelMultiplier: 1, touchMultiplier: 1.4, autoRaf: false });
var Y = () => lenis ? lenis.animatedScroll : window.scrollY;
var W = () => html.clientWidth;
var H = () => window.innerHeight;
var canvas = document.getElementById("stage");
var surface = () => {
  try {
    return makeStage(canvas, { base: "/data/", lite: small, dpr: small ? 2 : 1.75 });
  } catch {
    return null;
  }
};
var stage = still ? null : surface();
var director = stage ? makeDirector(stage, { onBroken: () => stand(director.broken) }) : null;
var stand = (only) => document.querySelectorAll("[data-still]").forEach((s) => {
  if (only) {
    if (!only.has((s.dataset.scene || s.dataset.peekFor || "").split(":")[0])) return;
    s.classList.add("stand");
  }
  if (!s.querySelector(":scope > picture")) s.insertAdjacentHTML("beforeend", s.dataset.still);
});
var plain = () => {
  html.classList.add("nogl");
  stand();
};
var dead = false;
var drawn = (t, y) => {
  if (!director || dead) return false;
  try {
    return director.frame(t, y);
  } catch (e) {
    dead = true;
    console.warn("drawing stopped, still pictures instead", e);
    plain();
    return false;
  }
};
if (!stage) plain();
else canvas.addEventListener("stage-lost", plain, { once: true });
var reveals = makeReveals({ still });
var chapters = makeChapters();
var nav = makeNav({ still });
var parts = makeParts({ director, still, lenis, small, touch });
makeZoom({ still, lenis });
var slow = 0;
var seen = 0;
var before = 0;
var level = 0;
var first = 0;
var settled = false;
var steps = small ? [[2, 1], [1.6, 1], [1.3, 0.8], [1, 0.6]] : [[1.75, 1], [1.35, 1], [1.15, 0.72], [1, 0.5]];
var sharp = () => Math.min(devicePixelRatio || 1, steps[level][0]);
var measure = () => {
  const y = Y();
  if (stage) {
    stage.resize(W(), H(), sharp());
    director.refresh(y);
  }
  chapters.refresh(y);
  nav.refresh(y);
};
function begin(root) {
  html.classList.remove("menu-open");
  director?.scan(body);
  if (html.classList.contains("nogl")) plain();
  else if (director?.broken.size) stand(director.broken);
  chapters.scan(root, Y());
  nav.refresh(Y());
  nav.mark();
  reveals.scan(body);
  parts.scan(root);
  lenis?.resize();
  drags(root);
  peeks(root);
}
var quality = (n) => {
  level = n;
  stage.setShare(steps[n][1]);
  stage.resize(W(), H(), sharp());
};
function loop(ms) {
  lenis?.raf(ms);
  const y = Y();
  const drew = drawn(ms / 1e3, y);
  chapters.frame(y);
  nav.frame(y, H());
  if (drew && !document.hidden) {
    const d = ms - before;
    if (d < 120) {
      seen++;
      slow += d;
    }
    if (seen === 50) {
      const avg = slow / 50;
      seen = slow = 0;
      if (!settled && avg > 21) {
        if (level < steps.length - 1) {
          if (!level) first = avg;
          quality(level + 1);
        } else {
          settled = true;
          if (avg > first * 0.85) quality(0);
        }
      }
    }
  }
  before = ms;
  requestAnimationFrame(loop);
}
var rs = 0;
var wide = innerWidth;
addEventListener("resize", () => {
  const bars = touch && innerWidth === wide;
  wide = innerWidth;
  clearTimeout(rs);
  rs = setTimeout(measure, bars ? 350 : 90);
});
new ResizeObserver(() => {
  clearTimeout(rs);
  rs = setTimeout(measure, 60);
}).observe(body);
if (director && !touch) {
  addEventListener("pointermove", (e) => director.pointer(e.clientX, e.clientY, true), { passive: true });
  document.addEventListener("pointerleave", () => director.pointer(innerWidth / 2, innerHeight / 2, false));
}
function drags(root) {
  if (!director) return;
  root.querySelectorAll("[data-drag]").forEach((el) => {
    let on = false, x = 0, y = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest("a, button, input")) return;
      on = true;
      x = e.clientX;
      y = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.classList.add("held");
    });
    el.addEventListener("pointermove", (e) => {
      if (!on) return;
      director.drag(e.clientX - x, touch ? 0 : e.clientY - y);
      x = e.clientX;
      y = e.clientY;
    });
    for (const k of ["pointerup", "pointercancel"]) el.addEventListener(k, () => {
      if (!on) return;
      on = false;
      director.drop();
      el.classList.remove("held");
    });
  });
}
function peeks(root) {
  const slot = root.querySelector("[data-peek-slot]");
  if (!slot) return;
  const items = [...root.querySelectorAll("[data-peek]")], pick = (a) => {
    if (a.classList.contains("is")) return;
    items.forEach((i) => i.classList.toggle("is", i === a));
    slot.dataset.now = a.dataset.peek;
    const s = slot.closest("[data-peek-dark]");
    if (s) {
      s.toggleAttribute("data-dark", s.dataset.peekDark === a.dataset.peek);
      nav.refresh(Y());
    }
    director?.peek(a.dataset.peek, slot);
    root.querySelectorAll("[data-peek-for]").forEach((c) => c.classList.toggle("is", c.dataset.peekFor === a.dataset.peek));
  };
  items.forEach((a) => {
    a.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") pick(a);
    });
    a.addEventListener("focus", () => pick(a));
  });
  if (items[0]) pick(items[0]);
  const list = items[0]?.closest("ul");
  if (list && list.scrollWidth > list.clientWidth + 40) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) pick(e.target.querySelector("[data-peek]"));
    }, { root: list, threshold: 0.62 });
    items.forEach((i) => io.observe(i.closest("li")));
  }
}
var target = (hash) => {
  try {
    return hash && hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    return null;
  }
};
var jump = (to, soft) => {
  if (typeof to === "string") {
    const el = target(to);
    to = el ? el.getBoundingClientRect().top + Y() - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) : 0;
  }
  if (lenis) lenis.scrollTo(to, soft ? { duration: Math.min(1.6, 0.7 + Math.abs(to - Y()) / 9e3), lock: true } : { immediate: true, force: true });
  else window.scrollTo(0, to);
};
var shut = () => {
  html.classList.remove("menu-open");
  document.querySelectorAll("[data-menu]").forEach((x) => x.setAttribute("aria-expanded", "false"));
  lenis?.start();
};
var turn = 0;
var fly = () => {
  if (!director) return;
  const n = ++turn, go = () => {
    if (n === turn) director.release(1050);
  }, name = director.nearest;
  name && !stage.cloud.has(name) ? Promise.race([director.want(name), wait(1200)]).then(go) : go();
};
var closeAll = () => document.querySelectorAll("dialog[open]").forEach((d) => d.close());
matchMedia("(min-width: 861px)").addEventListener("change", shut);
var router = makeRouter({
  warm: (page) => {
    const m = director && page.match(/data-(?:scene|peek)="([\w:]+)"/);
    if (m) director.want(m[1]);
  },
  y: Y,
  scrollTo: (to) => {
    closeAll();
    shut();
    jump(to || 0, typeof to === "string");
    if (typeof to === "string") {
      const el = target(to);
      if (el) {
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }
      dispatchEvent(new Event("place"));
    }
  },
  async leave() {
    turn++;
    closeAll();
    director?.hold();
    html.classList.add("away");
    lenis?.stop();
    await wait(still ? 0 : 230);
  },
  async enter({ hash, top }) {
    html.classList.add("arrive");
    html.classList.remove("away");
    shut();
    lenis?.resize();
    jump(top ?? (hash || 0), false);
    begin(document.querySelector("main"));
    fly();
    nav.show();
    await frame();
    await frame();
    html.classList.remove("arrive");
    const h = document.querySelector("main h1");
    if (h && !hash) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
    const say = document.getElementById("say");
    if (say) say.textContent = document.title;
  }
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-menu]");
  if (!b) return;
  const open = html.classList.toggle("menu-open");
  document.querySelectorAll("[data-menu]").forEach((x) => x.setAttribute("aria-expanded", open));
  open ? lenis?.stop() : lenis?.start();
  if (open) nav.show();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && html.classList.contains("menu-open")) document.querySelector("[data-menu]").click();
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const t = b.querySelector("span");
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    b.classList.add("done");
    t.textContent = "Copied";
    document.getElementById("say").textContent = "Email address copied";
  } catch {
    t.textContent = "Press Ctrl+C";
    const r = document.createRange();
    r.selectNodeContents(b.previousSibling);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
  }
  setTimeout(() => {
    b.classList.remove("done");
    t.textContent = "Copy";
  }, 2200);
});
var grow = (ms) => new Promise((ok) => {
  if (!director) return ok();
  const t0 = performance.now(), go = (t) => {
    const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 2.2);
    director.gate(Math.max(2e-3, e));
    k < 1 ? requestAnimationFrame(go) : ok();
  };
  requestAnimationFrame(go);
});
async function start() {
  const boot = document.querySelector("[data-boot]"), main = document.querySelector("main"), fonts = Promise.race([document.fonts.ready, wait(1500)]);
  measure();
  requestAnimationFrame(loop);
  const back = history.state?.y || 0, first2 = boot && html.classList.contains("booting") && director && !back && location.hash.length < 2;
  if (!first2) {
    html.classList.remove("booting");
    boot?.remove();
    begin(main);
    if (location.hash.length > 1 || back) {
      await fonts;
      measure();
      jump(back || location.hash, false);
    }
    director?.gate(2e-3);
    grow(1100);
    fonts.then(measure);
    return;
  }
  lenis.stop();
  director.scan(boot);
  await Promise.all([grow(950), fonts, wait(950)]);
  director.hold();
  boot.querySelector("[data-plume]").remove();
  begin(main);
  director.release(1150);
  html.classList.add("opened");
  const ease2 = "cubic-bezier(.62,.02,.14,1)", pairs = [...boot.querySelectorAll("[data-letter]")].map((b) => [b, document.querySelector(`[data-land="${b.dataset.letter}"]`)]).filter(([, h]) => h);
  await Promise.all(pairs.map(([b, h]) => {
    const a = b.getBoundingClientRect(), z = h.getBoundingClientRect();
    return b.animate([{ transform: "none" }, { transform: `translate(${z.left - a.left}px, ${z.top - a.top}px) scale(${z.height / a.height})` }], { duration: 950, easing: ease2, fill: "forwards" }).finished;
  }));
  html.classList.remove("booting", "opened");
  boot.remove();
  lenis.start();
  measure();
}
start();
window.lenis = lenis;
if (true) Object.assign(window, { director, stage, router });
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vbm9kZV9tb2R1bGVzL2xlbmlzL3BhY2thZ2UuanNvbiIsICIuLi8uLi9ub2RlX21vZHVsZXMvbGVuaXMvcGFja2FnZXMvY29yZS9zcmMvbWF0aHMudHMiLCAiLi4vLi4vbm9kZV9tb2R1bGVzL2xlbmlzL3BhY2thZ2VzL2NvcmUvc3JjL2FuaW1hdGUudHMiLCAiLi4vLi4vbm9kZV9tb2R1bGVzL2xlbmlzL3BhY2thZ2VzL2NvcmUvc3JjL2RlYm91bmNlLnRzIiwgIi4uLy4uL25vZGVfbW9kdWxlcy9sZW5pcy9wYWNrYWdlcy9jb3JlL3NyYy9kaW1lbnNpb25zLnRzIiwgIi4uLy4uL25vZGVfbW9kdWxlcy9sZW5pcy9wYWNrYWdlcy9jb3JlL3NyYy9lbWl0dGVyLnRzIiwgIi4uLy4uL25vZGVfbW9kdWxlcy9sZW5pcy9wYWNrYWdlcy9jb3JlL3NyYy9rZXlib2FyZC50cyIsICIuLi8uLi9ub2RlX21vZHVsZXMvbGVuaXMvcGFja2FnZXMvY29yZS9zcmMvdmlydHVhbC1zY3JvbGwudHMiLCAiLi4vLi4vbm9kZV9tb2R1bGVzL2xlbmlzL3BhY2thZ2VzL2NvcmUvc3JjL2xlbmlzLnRzIiwgIi4uLy4uL3NyYy9qcy9nbC9sb29rLmpzIiwgIi4uLy4uL3NyYy9qcy9nbC9zb2xpZC5qcyIsICIuLi8uLi9zcmMvanMvZ2wvZmVhdGhlci5qcyIsICIuLi8uLi9zcmMvanMvZ2wvc3RhZ2UuanMiLCAiLi4vLi4vc3JjL2pzL2dsL2RpcmVjdG9yLmpzIiwgIi4uLy4uL3NyYy9qcy9yb3V0ZXIuanMiLCAiLi4vLi4vc3JjL2pzL3JldmVhbC5qcyIsICIuLi8uLi9zcmMvanMvcGFydHMvaW5kZXguanMiLCAiLi4vLi4vc3JjL2pzL3pvb20uanMiLCAiLi4vLi4vc3JjL2pzL2FwcC5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiIiwgIi8qKlxuICogQ2xhbXAgYSB2YWx1ZSBiZXR3ZWVuIGEgbWluaW11bSBhbmQgbWF4aW11bSB2YWx1ZVxuICpcbiAqIEBwYXJhbSBtaW4gTWluaW11bSB2YWx1ZVxuICogQHBhcmFtIGlucHV0IFZhbHVlIHRvIGNsYW1wXG4gKiBAcGFyYW0gbWF4IE1heGltdW0gdmFsdWVcbiAqIEByZXR1cm5zIENsYW1wZWQgdmFsdWVcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wKG1pbjogbnVtYmVyLCBpbnB1dDogbnVtYmVyLCBtYXg6IG51bWJlcikge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihpbnB1dCwgbWF4KSlcbn1cblxuLyoqXG4gKiBUcnVuY2F0ZSBhIGZsb2F0aW5nLXBvaW50IG51bWJlciB0byBhIHNwZWNpZmllZCBudW1iZXIgb2YgZGVjaW1hbCBwbGFjZXNcbiAqXG4gKiBAcGFyYW0gdmFsdWUgVmFsdWUgdG8gdHJ1bmNhdGVcbiAqIEBwYXJhbSBkZWNpbWFscyBOdW1iZXIgb2YgZGVjaW1hbCBwbGFjZXMgdG8gdHJ1bmNhdGUgdG9cbiAqIEByZXR1cm5zIFRydW5jYXRlZCB2YWx1ZVxuICovXG5leHBvcnQgZnVuY3Rpb24gdHJ1bmNhdGUodmFsdWU6IG51bWJlciwgZGVjaW1hbHMgPSAwKSB7XG4gIHJldHVybiBOdW1iZXIucGFyc2VGbG9hdCh2YWx1ZS50b0ZpeGVkKGRlY2ltYWxzKSlcbn1cblxuLyoqXG4gKiAgTGluZWFybHkgaW50ZXJwb2xhdGUgYmV0d2VlbiB0d28gdmFsdWVzIHVzaW5nIGFuIGFtb3VudCAoMCA8PSB0IDw9IDEpXG4gKlxuICogQHBhcmFtIHggRmlyc3QgdmFsdWVcbiAqIEBwYXJhbSB5IFNlY29uZCB2YWx1ZVxuICogQHBhcmFtIHQgQW1vdW50IHRvIGludGVycG9sYXRlICgwIDw9IHQgPD0gMSlcbiAqIEByZXR1cm5zIEludGVycG9sYXRlZCB2YWx1ZVxuICovXG5leHBvcnQgZnVuY3Rpb24gbGVycCh4OiBudW1iZXIsIHk6IG51bWJlciwgdDogbnVtYmVyKSB7XG4gIHJldHVybiAoMSAtIHQpICogeCArIHQgKiB5XG59XG5cbi8qKlxuICogRGFtcCBhIHZhbHVlIG92ZXIgdGltZSB1c2luZyBhIGRhbXBpbmcgZmFjdG9yXG4gKiB7QGxpbmsgaHR0cDovL3d3dy5yb3J5ZHJpc2NvbGwuY29tLzIwMTYvMDMvMDcvZnJhbWUtcmF0ZS1pbmRlcGVuZGVudC1kYW1waW5nLXVzaW5nLWxlcnAvfVxuICpcbiAqIEBwYXJhbSB4IEluaXRpYWwgdmFsdWVcbiAqIEBwYXJhbSB5IFRhcmdldCB2YWx1ZVxuICogQHBhcmFtIGxhbWJkYSBEYW1waW5nIGZhY3RvclxuICogQHBhcmFtIGR0IFRpbWUgZWxhcHNlZCBzaW5jZSB0aGUgbGFzdCB1cGRhdGVcbiAqIEByZXR1cm5zIERhbXBlZCB2YWx1ZVxuICovXG5leHBvcnQgZnVuY3Rpb24gZGFtcCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFtYmRhOiBudW1iZXIsIGRlbHRhVGltZTogbnVtYmVyKSB7XG4gIHJldHVybiBsZXJwKHgsIHksIDEgLSBNYXRoLmV4cCgtbGFtYmRhICogZGVsdGFUaW1lKSlcbn1cblxuLyoqXG4gKiBDYWxjdWxhdGUgdGhlIG1vZHVsbyBvZiB0aGUgZGl2aWRlbmQgYW5kIGRpdmlzb3Igd2hpbGUga2VlcGluZyB0aGUgcmVzdWx0IHdpdGhpbiB0aGUgc2FtZSBzaWduIGFzIHRoZSBkaXZpc29yXG4gKiB7QGxpbmsgaHR0cHM6Ly9hbmd1c2Nyb2xsLmNvbS9qdXN0L2p1c3QtbW9kdWxvfVxuICpcbiAqIEBwYXJhbSBuIERpdmlkZW5kXG4gKiBAcGFyYW0gZCBEaXZpc29yXG4gKiBAcmV0dXJucyBNb2R1bG9cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG1vZHVsbyhuOiBudW1iZXIsIGQ6IG51bWJlcikge1xuICByZXR1cm4gKChuICUgZCkgKyBkKSAlIGRcbn1cbiIsICJpbXBvcnQgeyBjbGFtcCwgZGFtcCB9IGZyb20gJy4vbWF0aHMnXG5pbXBvcnQgdHlwZSB7IEVhc2luZ0Z1bmN0aW9uLCBGcm9tVG9PcHRpb25zLCBPblVwZGF0ZUNhbGxiYWNrIH0gZnJvbSAnLi90eXBlcydcblxuLy8gTGVycGluZyBhc3ltcHRvdGljYWxseSBhcHByb2FjaGVzIHRoZSB0YXJnZXQgYnV0IG5ldmVyIGV4YWN0bHkgcmVhY2hlcyBpdC5cbi8vIE9uY2UgdGhlIHZhbHVlIGlzIHdpdGhpbiBFUFNJTE9OIG9mIHRoZSB0YXJnZXQgdGhlIGFuaW1hdGlvbiBpcyBjb25zaWRlcmVkXG4vLyBjb21wbGV0ZWQgYW5kIHNuYXBwZWQgdG8gdGhlIGV4YWN0IHRhcmdldCDigJQgcHJldmVudGluZyBhbiBlZmZlY3RpdmVseVxuLy8gaW5maW5pdGUsIG5ldmVyLWVuZGluZyBhbmltYXRpb24uXG4vLyBBIGRpc3RhbmNlLCBub3QgYSBjb21wYXJpc29uIG9mIGJvdGggdmFsdWVzIHJvdW5kZWQ6IGEgdGFyZ2V0IG9uIGEgcm91bmRpbmdcbi8vIGJvdW5kYXJ5ICgxMDAuNSkgYXBwcm9hY2hlZCBmcm9tIGJlbG93IG5ldmVyIHJvdW5kcyBsaWtlIGl0cyB0YXJnZXQgZG9lcyxcbi8vIHNvIHRoZSBhbmltYXRpb24gbmV2ZXIgY29tcGxldGVkLlxuLy8gVGhlIHNhbWUgdmFsdWUgYXMgb24gdjIsIHNtYWxsZXIgdGhhbiBhIGRldmljZSBwaXhlbCBvbiBhbnkgc2NyZWVuLiBBdCBoYWxmXG4vLyBhIHBpeGVsLCBhIHdoZWVsIGRlbHRhIHNtYWxsZXIgdGhhbiB0aGF0IGNvbXBsZXRlZCBvbiBpdHMgZmlyc3QgZnJhbWUgYW5kXG4vLyB0aGUgYnJvd3NlciByb3VuZGVkIGl0IGF3YXksIHNvIGEgc2xvdyBzdHJlYW0gb2YgdGhlbSBuZXZlciBtb3ZlZCB0aGUgcGFnZVxuLy8gKCMyMTUpLiBTbWFsbGVyIG9ubHkgbWFrZXMgdGhlIGludmlzaWJsZSBlbmQgb2YgdGhlIGFuaW1hdGlvbiBsb25nZXI6IGF0XG4vLyB0aGUgZGVmYXVsdCBsZXJwLCBlYWNoIGRpdmlzaW9uIGJ5IDEwIGhvbGRzIGBpc1Njcm9sbGluZ2AsIGBvbkNvbXBsZXRlYCxcbi8vIGBzY3JvbGxlbmRgIGFuZCBhIGBzY3JvbGxUb2AgbG9jayBhYm91dCAwLjRzIG1vcmUuXG5jb25zdCBFUFNJTE9OID0gMC4wNVxuXG4vKipcbiAqIEFuaW1hdGUgY2xhc3MgdG8gaGFuZGxlIHZhbHVlIGFuaW1hdGlvbnMgd2l0aCBsZXJwaW5nIG9yIGVhc2luZ1xuICpcbiAqIEBleGFtcGxlXG4gKiBjb25zdCBhbmltYXRlID0gbmV3IEFuaW1hdGUoKVxuICogYW5pbWF0ZS5mcm9tVG8oMCwgMTAwLCB7IGR1cmF0aW9uOiAxLCBlYXNpbmc6ICh0KSA9PiB0IH0pXG4gKiBhbmltYXRlLmFkdmFuY2UoMC41KSAvLyA1MFxuICovXG5leHBvcnQgY2xhc3MgQW5pbWF0ZSB7XG4gIGlzUnVubmluZyA9IGZhbHNlXG4gIHZhbHVlID0gMFxuICBmcm9tID0gMFxuICB0byA9IDBcbiAgY3VycmVudFRpbWUgPSAwXG5cbiAgLy8gVGhlc2UgYXJlIGluc3RhbnRpYXRlZCBpbiB0aGUgZnJvbVRvIG1ldGhvZFxuICBsZXJwPzogbnVtYmVyXG4gIGR1cmF0aW9uPzogbnVtYmVyXG4gIGVhc2luZz86IEVhc2luZ0Z1bmN0aW9uXG4gIG9uVXBkYXRlPzogT25VcGRhdGVDYWxsYmFja1xuXG4gIC8qKlxuICAgKiBBZHZhbmNlIHRoZSBhbmltYXRpb24gYnkgdGhlIGdpdmVuIGRlbHRhIHRpbWVcbiAgICpcbiAgICogQHBhcmFtIGRlbHRhVGltZSAtIFRoZSB0aW1lIGluIHNlY29uZHMgdG8gYWR2YW5jZSB0aGUgYW5pbWF0aW9uXG4gICAqL1xuICBhZHZhbmNlKGRlbHRhVGltZTogbnVtYmVyKSB7XG4gICAgaWYgKCF0aGlzLmlzUnVubmluZykgcmV0dXJuXG5cbiAgICBsZXQgY29tcGxldGVkID0gZmFsc2VcblxuICAgIGlmICh0aGlzLmR1cmF0aW9uICYmIHRoaXMuZWFzaW5nKSB7XG4gICAgICB0aGlzLmN1cnJlbnRUaW1lICs9IGRlbHRhVGltZVxuICAgICAgY29uc3QgbGluZWFyUHJvZ3Jlc3MgPSBjbGFtcCgwLCB0aGlzLmN1cnJlbnRUaW1lIC8gdGhpcy5kdXJhdGlvbiwgMSlcblxuICAgICAgY29tcGxldGVkID0gbGluZWFyUHJvZ3Jlc3MgPj0gMVxuICAgICAgY29uc3QgZWFzZWRQcm9ncmVzcyA9IGNvbXBsZXRlZCA/IDEgOiB0aGlzLmVhc2luZyhsaW5lYXJQcm9ncmVzcylcbiAgICAgIHRoaXMudmFsdWUgPSB0aGlzLmZyb20gKyAodGhpcy50byAtIHRoaXMuZnJvbSkgKiBlYXNlZFByb2dyZXNzXG4gICAgfSBlbHNlIGlmICh0aGlzLmxlcnApIHtcbiAgICAgIHRoaXMudmFsdWUgPSBkYW1wKHRoaXMudmFsdWUsIHRoaXMudG8sIHRoaXMubGVycCAqIDYwLCBkZWx0YVRpbWUpXG4gICAgICBpZiAoTWF0aC5hYnModGhpcy50byAtIHRoaXMudmFsdWUpIDwgRVBTSUxPTikge1xuICAgICAgICB0aGlzLnZhbHVlID0gdGhpcy50b1xuICAgICAgICBjb21wbGV0ZWQgPSB0cnVlXG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIElmIG5vIGVhc2luZyBvciBsZXJwLCBqdXN0IGp1bXAgdG8gdGhlIGVuZCB2YWx1ZVxuICAgICAgdGhpcy52YWx1ZSA9IHRoaXMudG9cbiAgICAgIGNvbXBsZXRlZCA9IHRydWVcbiAgICB9XG5cbiAgICBpZiAoY29tcGxldGVkKSB7XG4gICAgICB0aGlzLnN0b3AoKVxuICAgIH1cblxuICAgIC8vIENhbGwgdGhlIG9uVXBkYXRlIGNhbGxiYWNrIHdpdGggdGhlIGN1cnJlbnQgdmFsdWUgYW5kIGNvbXBsZXRlZCBzdGF0dXNcbiAgICB0aGlzLm9uVXBkYXRlPy4odGhpcy52YWx1ZSwgY29tcGxldGVkKVxuICB9XG5cbiAgLyoqIFN0b3AgdGhlIGFuaW1hdGlvbiAqL1xuICBzdG9wKCkge1xuICAgIHRoaXMuaXNSdW5uaW5nID0gZmFsc2VcbiAgfVxuXG4gIC8qKlxuICAgKiBTZXQgdXAgdGhlIGFuaW1hdGlvbiBmcm9tIGEgc3RhcnRpbmcgdmFsdWUgdG8gYW4gZW5kaW5nIHZhbHVlXG4gICAqIHdpdGggb3B0aW9uYWwgcGFyYW1ldGVycyBmb3IgbGVycGluZywgZHVyYXRpb24sIGVhc2luZywgYW5kIG9uVXBkYXRlIGNhbGxiYWNrXG4gICAqXG4gICAqIEBwYXJhbSBmcm9tIC0gVGhlIHN0YXJ0aW5nIHZhbHVlXG4gICAqIEBwYXJhbSB0byAtIFRoZSBlbmRpbmcgdmFsdWVcbiAgICogQHBhcmFtIG9wdGlvbnMgLSBPcHRpb25zIGZvciB0aGUgYW5pbWF0aW9uXG4gICAqL1xuICBmcm9tVG8oXG4gICAgZnJvbTogbnVtYmVyLFxuICAgIHRvOiBudW1iZXIsXG4gICAgeyBsZXJwLCBkdXJhdGlvbiwgZWFzaW5nLCBvblN0YXJ0LCBvblVwZGF0ZSB9OiBGcm9tVG9PcHRpb25zXG4gICkge1xuICAgIHRoaXMuZnJvbSA9IHRoaXMudmFsdWUgPSBmcm9tXG4gICAgdGhpcy50byA9IHRvXG4gICAgdGhpcy5sZXJwID0gbGVycFxuICAgIHRoaXMuZHVyYXRpb24gPSBkdXJhdGlvblxuICAgIHRoaXMuZWFzaW5nID0gZWFzaW5nXG4gICAgdGhpcy5jdXJyZW50VGltZSA9IDBcbiAgICB0aGlzLmlzUnVubmluZyA9IHRydWVcblxuICAgIG9uU3RhcnQ/LigpXG4gICAgdGhpcy5vblVwZGF0ZSA9IG9uVXBkYXRlXG4gIH1cbn1cbiIsICJleHBvcnQgZnVuY3Rpb24gZGVib3VuY2U8Q0IgZXh0ZW5kcyAoLi4uYXJnczogdW5rbm93bltdKSA9PiB2b2lkPihcbiAgY2FsbGJhY2s6IENCLFxuICBkZWxheTogbnVtYmVyXG4pIHtcbiAgbGV0IHRpbWVyOiBudW1iZXIgfCB1bmRlZmluZWRcbiAgcmV0dXJuIGZ1bmN0aW9uIDxUPih0aGlzOiBULCAuLi5hcmdzOiBQYXJhbWV0ZXJzPHR5cGVvZiBjYWxsYmFjaz4pIHtcbiAgICBjbGVhclRpbWVvdXQodGltZXIpXG4gICAgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRpbWVyID0gdW5kZWZpbmVkXG4gICAgICBjYWxsYmFjay5hcHBseSh0aGlzLCBhcmdzKVxuICAgIH0sIGRlbGF5KVxuICB9XG59XG4iLCAiaW1wb3J0IHsgZGVib3VuY2UgfSBmcm9tICcuL2RlYm91bmNlJ1xuXG4vKipcbiAqIERpbWVuc2lvbnMgY2xhc3MgdG8gaGFuZGxlIHRoZSBzaXplIG9mIHRoZSBjb250ZW50IGFuZCB3cmFwcGVyXG4gKlxuICogQGV4YW1wbGVcbiAqIGNvbnN0IGRpbWVuc2lvbnMgPSBuZXcgRGltZW5zaW9ucyh3cmFwcGVyLCBjb250ZW50KVxuICogZGltZW5zaW9ucy5vbigncmVzaXplJywgKGUpID0+IHtcbiAqICAgY29uc29sZS5sb2coZS53aWR0aCwgZS5oZWlnaHQpXG4gKiB9KVxuICovXG5leHBvcnQgY2xhc3MgRGltZW5zaW9ucyB7XG4gIHdpZHRoID0gMFxuICBoZWlnaHQgPSAwXG4gIHNjcm9sbEhlaWdodCA9IDBcbiAgc2Nyb2xsV2lkdGggPSAwXG5cbiAgLy8gVGhlc2UgYXJlIGluc3RhbnRpYXRlZCBpbiB0aGUgY29uc3RydWN0b3IgYXMgdGhleSBuZWVkIGluZm9ybWF0aW9uIGZyb20gdGhlIG9wdGlvbnNcbiAgcHJpdmF0ZSBkZWJvdW5jZWRSZXNpemU/OiAoLi4uYXJnczogdW5rbm93bltdKSA9PiB2b2lkXG4gIHByaXZhdGUgd3JhcHBlclJlc2l6ZU9ic2VydmVyPzogUmVzaXplT2JzZXJ2ZXJcbiAgcHJpdmF0ZSBjb250ZW50UmVzaXplT2JzZXJ2ZXI/OiBSZXNpemVPYnNlcnZlclxuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgd3JhcHBlcjogSFRNTEVsZW1lbnQgfCBXaW5kb3cgfCBFbGVtZW50LFxuICAgIHByaXZhdGUgY29udGVudDogSFRNTEVsZW1lbnQgfCBFbGVtZW50LFxuICAgIHsgYXV0b1Jlc2l6ZSA9IHRydWUsIGRlYm91bmNlOiBkZWJvdW5jZVZhbHVlID0gMjUwIH0gPSB7fVxuICApIHtcbiAgICBpZiAoYXV0b1Jlc2l6ZSkge1xuICAgICAgdGhpcy5kZWJvdW5jZWRSZXNpemUgPSBkZWJvdW5jZSh0aGlzLnJlc2l6ZSwgZGVib3VuY2VWYWx1ZSlcblxuICAgICAgaWYgKHRoaXMud3JhcHBlciBpbnN0YW5jZW9mIFdpbmRvdykge1xuICAgICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5kZWJvdW5jZWRSZXNpemUpXG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLndyYXBwZXJSZXNpemVPYnNlcnZlciA9IG5ldyBSZXNpemVPYnNlcnZlcih0aGlzLmRlYm91bmNlZFJlc2l6ZSlcbiAgICAgICAgdGhpcy53cmFwcGVyUmVzaXplT2JzZXJ2ZXIub2JzZXJ2ZSh0aGlzLndyYXBwZXIpXG4gICAgICB9XG5cbiAgICAgIHRoaXMuY29udGVudFJlc2l6ZU9ic2VydmVyID0gbmV3IFJlc2l6ZU9ic2VydmVyKHRoaXMuZGVib3VuY2VkUmVzaXplKVxuICAgICAgdGhpcy5jb250ZW50UmVzaXplT2JzZXJ2ZXIub2JzZXJ2ZSh0aGlzLmNvbnRlbnQpXG4gICAgfVxuXG4gICAgdGhpcy5yZXNpemUoKVxuICB9XG5cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLndyYXBwZXJSZXNpemVPYnNlcnZlcj8uZGlzY29ubmVjdCgpXG4gICAgdGhpcy5jb250ZW50UmVzaXplT2JzZXJ2ZXI/LmRpc2Nvbm5lY3QoKVxuXG4gICAgaWYgKHRoaXMud3JhcHBlciA9PT0gd2luZG93ICYmIHRoaXMuZGVib3VuY2VkUmVzaXplKSB7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5kZWJvdW5jZWRSZXNpemUpXG4gICAgfVxuICB9XG5cbiAgcmVzaXplID0gKCkgPT4ge1xuICAgIHRoaXMub25XcmFwcGVyUmVzaXplKClcbiAgICB0aGlzLm9uQ29udGVudFJlc2l6ZSgpXG4gIH1cblxuICBvbldyYXBwZXJSZXNpemUgPSAoKSA9PiB7XG4gICAgaWYgKHRoaXMud3JhcHBlciBpbnN0YW5jZW9mIFdpbmRvdykge1xuICAgICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoXG4gICAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodFxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndpZHRoID0gdGhpcy53cmFwcGVyLmNsaWVudFdpZHRoXG4gICAgICB0aGlzLmhlaWdodCA9IHRoaXMud3JhcHBlci5jbGllbnRIZWlnaHRcbiAgICB9XG4gIH1cblxuICBvbkNvbnRlbnRSZXNpemUgPSAoKSA9PiB7XG4gICAgaWYgKHRoaXMud3JhcHBlciBpbnN0YW5jZW9mIFdpbmRvdykge1xuICAgICAgdGhpcy5zY3JvbGxIZWlnaHQgPSB0aGlzLmNvbnRlbnQuc2Nyb2xsSGVpZ2h0XG4gICAgICB0aGlzLnNjcm9sbFdpZHRoID0gdGhpcy5jb250ZW50LnNjcm9sbFdpZHRoXG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2Nyb2xsSGVpZ2h0ID0gdGhpcy53cmFwcGVyLnNjcm9sbEhlaWdodFxuICAgICAgdGhpcy5zY3JvbGxXaWR0aCA9IHRoaXMud3JhcHBlci5zY3JvbGxXaWR0aFxuICAgIH1cbiAgfVxuXG4gIGdldCBsaW1pdCgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5zY3JvbGxXaWR0aCAtIHRoaXMud2lkdGgsXG4gICAgICB5OiB0aGlzLnNjcm9sbEhlaWdodCAtIHRoaXMuaGVpZ2h0LFxuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogRW1pdHRlciBjbGFzcyB0byBoYW5kbGUgZXZlbnRzXG4gKiBAZXhhbXBsZVxuICogY29uc3QgZW1pdHRlciA9IG5ldyBFbWl0dGVyKClcbiAqIGVtaXR0ZXIub24oJ2V2ZW50JywgKGRhdGEpID0+IHtcbiAqICAgY29uc29sZS5sb2coZGF0YSlcbiAqIH0pXG4gKiBlbWl0dGVyLmVtaXQoJ2V2ZW50JywgJ2RhdGEnKVxuICovXG5leHBvcnQgY2xhc3MgRW1pdHRlciB7XG4gIHByaXZhdGUgZXZlbnRzOiBSZWNvcmQ8XG4gICAgc3RyaW5nLFxuICAgIEFycmF5PCguLi5hcmdzOiB1bmtub3duW10pID0+IHZvaWQ+IHwgdW5kZWZpbmVkXG4gID4gPSB7fVxuXG4gIC8qKlxuICAgKiBFbWl0IGFuIGV2ZW50IHdpdGggdGhlIGdpdmVuIGRhdGFcbiAgICogQHBhcmFtIGV2ZW50IEV2ZW50IG5hbWVcbiAgICogQHBhcmFtIGFyZ3MgRGF0YSB0byBwYXNzIHRvIHRoZSBldmVudCBoYW5kbGVyc1xuICAgKi9cbiAgZW1pdChldmVudDogc3RyaW5nLCAuLi5hcmdzOiB1bmtub3duW10pIHtcbiAgICBjb25zdCBjYWxsYmFja3MgPSB0aGlzLmV2ZW50c1tldmVudF0gfHwgW11cbiAgICBmb3IgKGxldCBpID0gMCwgbGVuZ3RoID0gY2FsbGJhY2tzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBjYWxsYmFja3NbaV0/LiguLi5hcmdzKVxuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBBZGQgYSBjYWxsYmFjayB0byB0aGUgZXZlbnRcbiAgICogQHBhcmFtIGV2ZW50IEV2ZW50IG5hbWVcbiAgICogQHBhcmFtIGNiIENhbGxiYWNrIGZ1bmN0aW9uXG4gICAqIEByZXR1cm5zIFVuc3Vic2NyaWJlIGZ1bmN0aW9uXG4gICAqL1xuICBvbjxDQiBleHRlbmRzICguLi5hcmdzOiB1bmtub3duW10pID0+IHZvaWQ+KGV2ZW50OiBzdHJpbmcsIGNiOiBDQikge1xuICAgIC8vIEFkZCB0aGUgY2FsbGJhY2sgdG8gdGhlIGV2ZW50J3MgY2FsbGJhY2sgbGlzdCwgb3IgY3JlYXRlIGEgbmV3IGxpc3Qgd2l0aCB0aGUgY2FsbGJhY2tcbiAgICBpZiAodGhpcy5ldmVudHNbZXZlbnRdKSB7XG4gICAgICB0aGlzLmV2ZW50c1tldmVudF0ucHVzaChjYilcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ldmVudHNbZXZlbnRdID0gW2NiXVxuICAgIH1cblxuICAgIC8vIFJldHVybiBhbiB1bnN1YnNjcmliZSBmdW5jdGlvblxuICAgIHJldHVybiAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50c1tldmVudF0gPSB0aGlzLmV2ZW50c1tldmVudF0/LmZpbHRlcigoaSkgPT4gY2IgIT09IGkpXG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFJlbW92ZSBhIGNhbGxiYWNrIGZyb20gdGhlIGV2ZW50XG4gICAqIEBwYXJhbSBldmVudCBFdmVudCBuYW1lXG4gICAqIEBwYXJhbSBjYWxsYmFjayBDYWxsYmFjayBmdW5jdGlvblxuICAgKi9cbiAgb2ZmPENCIGV4dGVuZHMgKC4uLmFyZ3M6IHVua25vd25bXSkgPT4gdm9pZD4oZXZlbnQ6IHN0cmluZywgY2FsbGJhY2s6IENCKSB7XG4gICAgdGhpcy5ldmVudHNbZXZlbnRdID0gdGhpcy5ldmVudHNbZXZlbnRdPy5maWx0ZXIoKGkpID0+IGNhbGxiYWNrICE9PSBpKVxuICB9XG5cbiAgLyoqXG4gICAqIFJlbW92ZSBhbGwgZXZlbnQgbGlzdGVuZXJzIGFuZCBjbGVhbiB1cFxuICAgKi9cbiAgZGVzdHJveSgpIHtcbiAgICB0aGlzLmV2ZW50cyA9IHt9XG4gIH1cbn1cbiIsICIvLyBXaGF0IGEga2V5IHByZXNzIHNjcm9sbHMgaW4gQ2hyb21pdW0gYW5kIFdlYktpdDogNDBweCBwZXIgYXJyb3csIDg3LjUlIG9mXG4vLyB0aGUgdmlld3BvcnQgcGVyIHBhZ2UuIE5vIHdlYiBBUEkgZXhwb3NlcyB0aGUgYnJvd3NlcidzIG93biBkaXN0YW5jZXMuXG5jb25zdCBMSU5FID0gNDBcbmNvbnN0IFBBR0UgPSAwLjg3NVxuXG4vLyBJbnB1dHMgdGhhdCBvbmx5IHVzZSBTcGFjZTogYXJyb3dzIGFuZCBwYWdlIGtleXMgc2Nyb2xsIHRoZSBwYWdlIGZyb20gdGhlbVxuY29uc3QgUFJFU1NBQkxFX0lOUFVUUyA9IG5ldyBTZXQoW1xuICAnYnV0dG9uJyxcbiAgJ2NoZWNrYm94JyxcbiAgJ2ltYWdlJyxcbiAgJ3Jlc2V0JyxcbiAgJ3N1Ym1pdCcsXG5dKVxuXG4vKiogV2hldGhlciB0aGUgZm9jdXNlZCBlbGVtZW50IHVzZXMgdGhlIGtleSBpdHNlbGYgaW5zdGVhZCBvZiBzY3JvbGxpbmcuICovXG5leHBvcnQgZnVuY3Rpb24gdXNlc0tleShlbGVtZW50OiBFdmVudFRhcmdldCB8IHVuZGVmaW5lZCwga2V5OiBzdHJpbmcpIHtcbiAgaWYgKCEoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxFbGVtZW50KSkgcmV0dXJuIGZhbHNlXG5cbiAgY29uc3QgaXNQcmVzc2FibGUgPVxuICAgIGVsZW1lbnQubWF0Y2hlcygnYnV0dG9uLCBzdW1tYXJ5JykgfHxcbiAgICAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgJiYgUFJFU1NBQkxFX0lOUFVUUy5oYXMoZWxlbWVudC50eXBlKSlcbiAgaWYgKGlzUHJlc3NhYmxlKSByZXR1cm4ga2V5ID09PSAnICdcblxuICByZXR1cm4gKFxuICAgIGVsZW1lbnQuaXNDb250ZW50RWRpdGFibGUgfHxcbiAgICBlbGVtZW50Lm1hdGNoZXMoJ2lucHV0LCB0ZXh0YXJlYSwgc2VsZWN0LCB2aWRlbywgYXVkaW8sIGVtYmVkLCBvYmplY3QnKSB8fFxuICAgIC8vIEEgY2xvc2VkIHNoYWRvdyByb290IGhpZGVzIHRoZSBlbGVtZW50IHRoYXQgaGFzIGZvY3VzIGluc2lkZSBpdCwgd2hpY2hcbiAgICAvLyBtYXkgYmUgYSB0ZXh0IGZpZWxkOiBpdHMgaG9zdCBrZWVwcyBldmVyeSBrZXlcbiAgICAoZWxlbWVudC5sb2NhbE5hbWUuaW5jbHVkZXMoJy0nKSAmJiAhZWxlbWVudC5zaGFkb3dSb290KVxuICApXG59XG5cbi8qKlxuICogVGhlIGRlbHRhcyBhIGtleSBzY3JvbGxzIGJ5LCBhcyBhIHdoZWVsIHdvdWxkIHNlbmQgdGhlbSwgb3IgYHVuZGVmaW5lZGAgZm9yXG4gKiBhIGtleSB0aGF0IGRvZXMgbm90IHNjcm9sbC5cbiAqXG4gKiBAcGFyYW0gdmlld3BvcnQgU2l6ZSBvZiB0aGUgdmlld3BvcnQgYWxvbmcgdGhlIHNjcm9sbCBheGlzXG4gKiBAcGFyYW0gc2Nyb2xsIFdoZXJlIHRoZSBzY3JvbGwgaXMgaGVhZGluZ1xuICogQHBhcmFtIGxpbWl0IFRoZSBtYXhpbXVtIHNjcm9sbCB2YWx1ZVxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0S2V5RGVsdGEoXG4gIHsga2V5LCBzaGlmdEtleSB9OiBLZXlib2FyZEV2ZW50LFxuICB2aWV3cG9ydDogbnVtYmVyLFxuICBzY3JvbGw6IG51bWJlcixcbiAgbGltaXQ6IG51bWJlclxuKSB7XG4gIC8vIFNoaWZ0ICsgU3BhY2UgcGFnZXMgdXAsIFNoaWZ0ICsgYW55IG90aGVyIGtleSBzZWxlY3RzIHRleHRcbiAgaWYgKHNoaWZ0S2V5ICYmIGtleSAhPT0gJyAnKSByZXR1cm5cblxuICBjb25zdCBwYWdlID0gdmlld3BvcnQgKiBQQUdFXG5cbiAgaWYgKGtleSA9PT0gJ0Fycm93VXAnKSByZXR1cm4geyBkZWx0YVg6IDAsIGRlbHRhWTogLUxJTkUgfVxuICBpZiAoa2V5ID09PSAnQXJyb3dEb3duJykgcmV0dXJuIHsgZGVsdGFYOiAwLCBkZWx0YVk6IExJTkUgfVxuICBpZiAoa2V5ID09PSAnQXJyb3dMZWZ0JykgcmV0dXJuIHsgZGVsdGFYOiAtTElORSwgZGVsdGFZOiAwIH1cbiAgaWYgKGtleSA9PT0gJ0Fycm93UmlnaHQnKSByZXR1cm4geyBkZWx0YVg6IExJTkUsIGRlbHRhWTogMCB9XG4gIGlmIChrZXkgPT09ICdQYWdlVXAnKSByZXR1cm4geyBkZWx0YVg6IDAsIGRlbHRhWTogLXBhZ2UgfVxuICBpZiAoa2V5ID09PSAnUGFnZURvd24nKSByZXR1cm4geyBkZWx0YVg6IDAsIGRlbHRhWTogcGFnZSB9XG4gIGlmIChrZXkgPT09ICcgJykgcmV0dXJuIHsgZGVsdGFYOiAwLCBkZWx0YVk6IHNoaWZ0S2V5ID8gLXBhZ2UgOiBwYWdlIH1cbiAgaWYgKGtleSA9PT0gJ0hvbWUnKSByZXR1cm4geyBkZWx0YVg6IDAsIGRlbHRhWTogLXNjcm9sbCB9XG4gIGlmIChrZXkgPT09ICdFbmQnKSByZXR1cm4geyBkZWx0YVg6IDAsIGRlbHRhWTogbGltaXQgLSBzY3JvbGwgfVxufVxuIiwgImltcG9ydCB7IEVtaXR0ZXIgfSBmcm9tICcuL2VtaXR0ZXInXG5pbXBvcnQgdHlwZSB7IFZpcnR1YWxTY3JvbGxDYWxsYmFjayB9IGZyb20gJy4vdHlwZXMnXG5cbmNvbnN0IExJTkVfSEVJR0hUID0gMTAwIC8gNlxuY29uc3QgbGlzdGVuZXJPcHRpb25zOiBBZGRFdmVudExpc3RlbmVyT3B0aW9ucyA9IHsgcGFzc2l2ZTogZmFsc2UgfVxuXG5mdW5jdGlvbiBnZXREZWx0YU11bHRpcGxpZXIoZGVsdGFNb2RlOiBudW1iZXIsIHNpemU6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChkZWx0YU1vZGUgPT09IDEpIHJldHVybiBMSU5FX0hFSUdIVFxuICBpZiAoZGVsdGFNb2RlID09PSAyKSByZXR1cm4gc2l6ZVxuICByZXR1cm4gMVxufVxuXG5leHBvcnQgY2xhc3MgVmlydHVhbFNjcm9sbCB7XG4gIHRvdWNoU3RhcnQgPSB7XG4gICAgeDogMCxcbiAgICB5OiAwLFxuICB9XG4gIGxhc3REZWx0YSA9IHtcbiAgICB4OiAwLFxuICAgIHk6IDAsXG4gIH1cbiAgd2luZG93ID0ge1xuICAgIHdpZHRoOiAwLFxuICAgIGhlaWdodDogMCxcbiAgfVxuICBwcml2YXRlIGVtaXR0ZXIgPSBuZXcgRW1pdHRlcigpXG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHJpdmF0ZSBlbGVtZW50OiBIVE1MRWxlbWVudCxcbiAgICBwcml2YXRlIG9wdGlvbnMgPSB7IHdoZWVsTXVsdGlwbGllcjogMSwgdG91Y2hNdWx0aXBsaWVyOiAxIH1cbiAgKSB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMub25XaW5kb3dSZXNpemUpXG4gICAgdGhpcy5vbldpbmRvd1Jlc2l6ZSgpXG5cbiAgICB0aGlzLmVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignd2hlZWwnLCB0aGlzLm9uV2hlZWwsIGxpc3RlbmVyT3B0aW9ucylcbiAgICB0aGlzLmVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAgICd0b3VjaHN0YXJ0JyxcbiAgICAgIHRoaXMub25Ub3VjaFN0YXJ0LFxuICAgICAgbGlzdGVuZXJPcHRpb25zXG4gICAgKVxuICAgIHRoaXMuZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3RvdWNobW92ZScsXG4gICAgICB0aGlzLm9uVG91Y2hNb3ZlLFxuICAgICAgbGlzdGVuZXJPcHRpb25zXG4gICAgKVxuICAgIHRoaXMuZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHRoaXMub25Ub3VjaEVuZCwgbGlzdGVuZXJPcHRpb25zKVxuICB9XG5cbiAgLyoqXG4gICAqIEFkZCBhbiBldmVudCBsaXN0ZW5lciBmb3IgdGhlIGdpdmVuIGV2ZW50IGFuZCBjYWxsYmFja1xuICAgKlxuICAgKiBAcGFyYW0gZXZlbnQgRXZlbnQgbmFtZVxuICAgKiBAcGFyYW0gY2FsbGJhY2sgQ2FsbGJhY2sgZnVuY3Rpb25cbiAgICovXG4gIG9uKGV2ZW50OiBzdHJpbmcsIGNhbGxiYWNrOiBWaXJ0dWFsU2Nyb2xsQ2FsbGJhY2spIHtcbiAgICByZXR1cm4gdGhpcy5lbWl0dGVyLm9uKGV2ZW50LCBjYWxsYmFjayBhcyAoLi4uYXJnczogdW5rbm93bltdKSA9PiB2b2lkKVxuICB9XG5cbiAgLyoqIFJlbW92ZSBhbGwgZXZlbnQgbGlzdGVuZXJzIGFuZCBjbGVhbiB1cCAqL1xuICBkZXN0cm95KCkge1xuICAgIHRoaXMuZW1pdHRlci5kZXN0cm95KClcblxuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uV2luZG93UmVzaXplKVxuXG4gICAgdGhpcy5lbGVtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3doZWVsJywgdGhpcy5vbldoZWVsLCBsaXN0ZW5lck9wdGlvbnMpXG4gICAgdGhpcy5lbGVtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoXG4gICAgICAndG91Y2hzdGFydCcsXG4gICAgICB0aGlzLm9uVG91Y2hTdGFydCxcbiAgICAgIGxpc3RlbmVyT3B0aW9uc1xuICAgIClcbiAgICB0aGlzLmVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihcbiAgICAgICd0b3VjaG1vdmUnLFxuICAgICAgdGhpcy5vblRvdWNoTW92ZSxcbiAgICAgIGxpc3RlbmVyT3B0aW9uc1xuICAgIClcbiAgICB0aGlzLmVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihcbiAgICAgICd0b3VjaGVuZCcsXG4gICAgICB0aGlzLm9uVG91Y2hFbmQsXG4gICAgICBsaXN0ZW5lck9wdGlvbnNcbiAgICApXG4gIH1cblxuICAvKipcbiAgICogRXZlbnQgaGFuZGxlciBmb3IgJ3RvdWNoc3RhcnQnIGV2ZW50XG4gICAqXG4gICAqIEBwYXJhbSBldmVudCBUb3VjaCBldmVudFxuICAgKi9cbiAgb25Ub3VjaFN0YXJ0ID0gKGV2ZW50OiBUb3VjaEV2ZW50KSA9PiB7XG4gICAgLy8gQHRzLWV4cGVjdC1lcnJvciAtIGV2ZW50LnRhcmdldFRvdWNoZXMgaXMgbm90IGRlZmluZWRcbiAgICBjb25zdCB7IGNsaWVudFgsIGNsaWVudFkgfSA9IGV2ZW50LnRhcmdldFRvdWNoZXNcbiAgICAgID8gZXZlbnQudGFyZ2V0VG91Y2hlc1swXVxuICAgICAgOiBldmVudFxuXG4gICAgdGhpcy50b3VjaFN0YXJ0LnggPSBjbGllbnRYXG4gICAgdGhpcy50b3VjaFN0YXJ0LnkgPSBjbGllbnRZXG5cbiAgICB0aGlzLmxhc3REZWx0YSA9IHtcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgIH1cblxuICAgIHRoaXMuZW1pdHRlci5lbWl0KCdzY3JvbGwnLCB7XG4gICAgICBkZWx0YVg6IDAsXG4gICAgICBkZWx0YVk6IDAsXG4gICAgICBldmVudCxcbiAgICB9KVxuICB9XG5cbiAgLyoqIEV2ZW50IGhhbmRsZXIgZm9yICd0b3VjaG1vdmUnIGV2ZW50ICovXG4gIG9uVG91Y2hNb3ZlID0gKGV2ZW50OiBUb3VjaEV2ZW50KSA9PiB7XG4gICAgLy8gQHRzLWV4cGVjdC1lcnJvciAtIGV2ZW50LnRhcmdldFRvdWNoZXMgaXMgbm90IGRlZmluZWRcbiAgICBjb25zdCB7IGNsaWVudFgsIGNsaWVudFkgfSA9IGV2ZW50LnRhcmdldFRvdWNoZXNcbiAgICAgID8gZXZlbnQudGFyZ2V0VG91Y2hlc1swXVxuICAgICAgOiBldmVudFxuXG4gICAgY29uc3QgZGVsdGFYID0gLShjbGllbnRYIC0gdGhpcy50b3VjaFN0YXJ0LngpICogdGhpcy5vcHRpb25zLnRvdWNoTXVsdGlwbGllclxuICAgIGNvbnN0IGRlbHRhWSA9IC0oY2xpZW50WSAtIHRoaXMudG91Y2hTdGFydC55KSAqIHRoaXMub3B0aW9ucy50b3VjaE11bHRpcGxpZXJcblxuICAgIHRoaXMudG91Y2hTdGFydC54ID0gY2xpZW50WFxuICAgIHRoaXMudG91Y2hTdGFydC55ID0gY2xpZW50WVxuXG4gICAgdGhpcy5sYXN0RGVsdGEgPSB7XG4gICAgICB4OiBkZWx0YVgsXG4gICAgICB5OiBkZWx0YVksXG4gICAgfVxuXG4gICAgdGhpcy5lbWl0dGVyLmVtaXQoJ3Njcm9sbCcsIHtcbiAgICAgIGRlbHRhWCxcbiAgICAgIGRlbHRhWSxcbiAgICAgIGV2ZW50LFxuICAgIH0pXG4gIH1cblxuICBvblRvdWNoRW5kID0gKGV2ZW50OiBUb3VjaEV2ZW50KSA9PiB7XG4gICAgdGhpcy5lbWl0dGVyLmVtaXQoJ3Njcm9sbCcsIHtcbiAgICAgIGRlbHRhWDogdGhpcy5sYXN0RGVsdGEueCxcbiAgICAgIGRlbHRhWTogdGhpcy5sYXN0RGVsdGEueSxcbiAgICAgIGV2ZW50LFxuICAgIH0pXG4gIH1cblxuICAvKiogRXZlbnQgaGFuZGxlciBmb3IgJ3doZWVsJyBldmVudCAqL1xuICBvbldoZWVsID0gKGV2ZW50OiBXaGVlbEV2ZW50KSA9PiB7XG4gICAgLy8gZGVsdGFNb2RlIGhhcyB0byBiZSByZWFkIGJlZm9yZSB0aGUgZGVsdGFzLiBGaXJlZm94IHJlcG9ydHMgYSBtb3VzZVxuICAgIC8vIHdoZWVsIGluIGxpbmVzLCBidXQgYW4gZXZlbnQgd2hvc2UgZGVsdGFzIGFyZSByZWFkIGZpcnN0IGFuc3dlcnMgaW5cbiAgICAvLyBwaXhlbHMgaW5zdGVhZCAoYW5kIGRlbHRhTW9kZSB0aGVuIHNheXMgcGl4ZWxzKSwgY29udmVydGVkIHdpdGggYSBsaW5lXG4gICAgLy8gaGVpZ2h0IEZpcmVmb3ggdGFrZXMgZnJvbSB0aGUgcGFnZS4gVGhlIHdoZWVsIHN0ZXAgd291bGQgdGhlbiBkZXBlbmQgb25cbiAgICAvLyB0aGUgcGFnZSBpbnN0ZWFkIG9mIExJTkVfSEVJR0hUICgjMTMxKVxuICAgIGNvbnN0IHsgZGVsdGFNb2RlIH0gPSBldmVudFxuICAgIGxldCB7IGRlbHRhWCwgZGVsdGFZIH0gPSBldmVudFxuXG4gICAgY29uc3QgbXVsdGlwbGllclggPSBnZXREZWx0YU11bHRpcGxpZXIoZGVsdGFNb2RlLCB0aGlzLndpbmRvdy53aWR0aClcbiAgICBjb25zdCBtdWx0aXBsaWVyWSA9IGdldERlbHRhTXVsdGlwbGllcihkZWx0YU1vZGUsIHRoaXMud2luZG93LmhlaWdodClcblxuICAgIGRlbHRhWCAqPSBtdWx0aXBsaWVyWFxuICAgIGRlbHRhWSAqPSBtdWx0aXBsaWVyWVxuXG4gICAgZGVsdGFYICo9IHRoaXMub3B0aW9ucy53aGVlbE11bHRpcGxpZXJcbiAgICBkZWx0YVkgKj0gdGhpcy5vcHRpb25zLndoZWVsTXVsdGlwbGllclxuXG4gICAgdGhpcy5lbWl0dGVyLmVtaXQoJ3Njcm9sbCcsIHsgZGVsdGFYLCBkZWx0YVksIGV2ZW50IH0pXG4gIH1cblxuICBvbldpbmRvd1Jlc2l6ZSA9ICgpID0+IHtcbiAgICB0aGlzLndpbmRvdyA9IHtcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IHZlcnNpb24gfSBmcm9tICcuLi8uLi8uLi9wYWNrYWdlLmpzb24nXG5pbXBvcnQgeyBBbmltYXRlIH0gZnJvbSAnLi9hbmltYXRlJ1xuaW1wb3J0IHsgRGltZW5zaW9ucyB9IGZyb20gJy4vZGltZW5zaW9ucydcbmltcG9ydCB7IEVtaXR0ZXIgfSBmcm9tICcuL2VtaXR0ZXInXG5pbXBvcnQgeyBnZXRLZXlEZWx0YSwgdXNlc0tleSB9IGZyb20gJy4va2V5Ym9hcmQnXG5pbXBvcnQgeyBjbGFtcCwgbW9kdWxvIH0gZnJvbSAnLi9tYXRocydcbmltcG9ydCB0eXBlIHtcbiAgTGVuaXNFdmVudCxcbiAgTGVuaXNPcHRpb25zLFxuICBTY3JvbGxDYWxsYmFjayxcbiAgU2Nyb2xsaW5nLFxuICBTY3JvbGxUb09wdGlvbnMsXG4gIFVzZXJEYXRhLFxuICBWaXJ0dWFsU2Nyb2xsQ2FsbGJhY2ssXG4gIFZpcnR1YWxTY3JvbGxEYXRhLFxufSBmcm9tICcuL3R5cGVzJ1xuaW1wb3J0IHsgVmlydHVhbFNjcm9sbCB9IGZyb20gJy4vdmlydHVhbC1zY3JvbGwnXG5cbi8vIFRlY2huaWNhbCBleHBsYW5hdGlvblxuLy8gLSBsaXN0ZW4gdG8gJ3doZWVsJyBldmVudHNcbi8vIC0gcHJldmVudCAnd2hlZWwnIGV2ZW50IHRvIHByZXZlbnQgc2Nyb2xsXG4vLyAtIG5vcm1hbGl6ZSB3aGVlbCBkZWx0YVxuLy8gLSBhZGQgZGVsdGEgdG8gdGFyZ2V0U2Nyb2xsXG4vLyAtIGFuaW1hdGUgc2Nyb2xsIHRvIHRhcmdldFNjcm9sbCAoc21vb3RoIGNvbnRleHQpXG4vLyAtIGlmIGFuaW1hdGlvbiBpcyBub3QgcnVubmluZywgbGlzdGVuIHRvICdzY3JvbGwnIGV2ZW50cyAobmF0aXZlIGNvbnRleHQpXG5cbnR5cGUgT3B0aW9uYWxQaWNrPFQsIEYgZXh0ZW5kcyBrZXlvZiBUPiA9IE9taXQ8VCwgRj4gJiBQYXJ0aWFsPFBpY2s8VCwgRj4+XG5cbmNvbnN0IGRlZmF1bHRFYXNpbmcgPSAodDogbnVtYmVyKSA9PiBNYXRoLm1pbigxLCAxLjAwMSAtIDIgKiogKC0xMCAqIHQpKVxuXG4vLyBFdmVyeSBsaXZlIGluc3RhbmNlIGtleWVkIGJ5IGl0cyByb290IGVsZW1lbnQ6IHRoZSBsb29rdXAgYmVoaW5kIGBMZW5pcy5nZXRgXG4vLyBhbmQgdGhlIGd1YXJkIHRoYXQga2VlcHMgYGFsbG93TmVzdGVkU2Nyb2xsOiAnc21vb3RoJ2AgZnJvbSBhZG9wdGluZyBhblxuLy8gZWxlbWVudCB0d2ljZSAob3Igb25lIHRoYXQgYWxyZWFkeSBoYXMgYSBtYW51YWwgaW5zdGFuY2UpLlxuY29uc3QgaW5zdGFuY2VzUmVnaXN0cnkgPSBuZXcgV2Vha01hcDxFbGVtZW50LCBMZW5pcz4oKVxuXG5leHBvcnQgY2xhc3MgTGVuaXMge1xuICBwcml2YXRlIF9pc1Njcm9sbGluZzogU2Nyb2xsaW5nID0gZmFsc2UgLy8gdHJ1ZSB3aGVuIHNjcm9sbCBpcyBhbmltYXRpbmdcbiAgcHJpdmF0ZSBfaXNTdG9wcGVkID0gZmFsc2UgLy8gdHJ1ZSBpZiB1c2VyIHNob3VsZCBub3QgYmUgYWJsZSB0byBzY3JvbGwgLSBlbmFibGUvZGlzYWJsZSBwcm9ncmFtbWF0aWNhbGx5XG4gIHByaXZhdGUgX2lzTG9ja2VkID0gZmFsc2UgLy8gc2FtZSBhcyBpc1N0b3BwZWQgYnV0IGVuYWJsZWQvZGlzYWJsZWQgd2hlbiBzY3JvbGwgcmVhY2hlcyB0YXJnZXRcbiAgcHJpdmF0ZSBfaXNNYW51YWxseUxvY2tlZCA9IGZhbHNlIC8vIGJldHdlZW4gbG9jaygpIGFuZCB1bmxvY2soKVxuICBwcml2YXRlIF9wcmV2ZW50TmV4dE5hdGl2ZVNjcm9sbEV2ZW50ID0gZmFsc2VcbiAgcHJpdmF0ZSBfcmVzZXRWZWxvY2l0eVRpbWVvdXQ6IFJldHVyblR5cGU8dHlwZW9mIHNldFRpbWVvdXQ+IHwgbnVsbCA9IG51bGxcbiAgcHJpdmF0ZSBfcmFmSWQ6IG51bWJlciB8IG51bGwgPSBudWxsXG4gIHByaXZhdGUgX2lzRHJhZ2dpbmdTZWxlY3Rpb24gPSBmYWxzZSAvLyB0cnVlIHdoaWxlIGEgdG91Y2ggaXMgZHJhZ2dpbmcgYW4gaU9TIHNlbGVjdGlvbiBoYW5kbGVcbiAgcHJpdmF0ZSBfcHJlc3NlZE5vZGU6IFdlYWtSZWY8Tm9kZT4gfCBudWxsID0gbnVsbCAvLyB0aGUgbGFzdCBlbGVtZW50IHByZXNzZWQsIHdoZXJlIGtleXMgc2Nyb2xsIGZyb20gd2hlbiBub3RoaW5nIGhhcyBmb2N1c1xuICAvLyBJbnN0YW5jZXMgYWRvcHRlZCB2aWEgYGFsbG93TmVzdGVkU2Nyb2xsOiAnc21vb3RoJ2AsIGFkdmFuY2VkIGJ5IHRoaXMgaW5zdGFuY2UncyByYWZcbiAgcHJpdmF0ZSByZWFkb25seSBuZXN0ZWRJbnN0YW5jZXMgPSBuZXcgU2V0PExlbmlzPigpXG4gIHByaXZhdGUgX25lc3RlZFN3ZWVwRnJhbWUgPSAwIC8vIGZyYW1lIGNvdW50ZXIgZ2F0aW5nIHRoZSBkaXNjb25uZWN0IHN3ZWVwXG4gIC8vIHRoZSBpbnN0YW5jZSB0aGF0IGNyZWF0ZWQgdGhpcyBvbmUgdmlhIGBhbGxvd05lc3RlZFNjcm9sbDogJ3Ntb290aCdgXG4gIHByaXZhdGUgX2Fkb3B0ZXI6IExlbmlzIHwgbnVsbCA9IG51bGxcbiAgLy8gYC5tYXRjaGVzYCBpcyByZWFkIGF0IHNjcm9sbCB0aW1lIHNvIHByZWZlcmVuY2UgY2hhbmdlcyBhcHBseSBsaXZlLCBubyBsaXN0ZW5lciBuZWVkZWRcbiAgcHJpdmF0ZSByZWFkb25seSByZWR1Y2VkTW90aW9uTWVkaWFRdWVyeSA9IHdpbmRvdy5tYXRjaE1lZGlhKFxuICAgICcocHJlZmVycy1yZWR1Y2VkLW1vdGlvbjogcmVkdWNlKSdcbiAgKVxuXG4gIC8qKlxuICAgKiBXaGV0aGVyIG9yIG5vdCB0aGUgdXNlciBpcyB0b3VjaGluZyB0aGUgc2NyZWVuXG4gICAqL1xuICBpc1RvdWNoaW5nPzogYm9vbGVhblxuICAvKipcbiAgICogV2hldGhlciBvciBub3QgdGhlIGRldmljZSBpcyBydW5uaW5nIGlPU1xuICAgKi9cbiAgaXNJb3M6IGJvb2xlYW5cbiAgLyoqXG4gICAqIFRoZSB0aW1lIGluIG1zIHNpbmNlIHRoZSBsZW5pcyBpbnN0YW5jZSB3YXMgY3JlYXRlZFxuICAgKi9cbiAgdGltZSA9IDBcbiAgLyoqXG4gICAqIFVzZXIgZGF0YSB0aGF0IHdpbGwgYmUgZm9yd2FyZGVkIHRocm91Z2ggdGhlIHNjcm9sbCBldmVudFxuICAgKlxuICAgKiBAZXhhbXBsZVxuICAgKiBsZW5pcy5zY3JvbGxUbygxMDAsIHtcbiAgICogICB1c2VyRGF0YToge1xuICAgKiAgICAgZm9vOiAnYmFyJ1xuICAgKiAgIH1cbiAgICogfSlcbiAgICovXG4gIHVzZXJEYXRhOiBVc2VyRGF0YSA9IHt9XG4gIC8qKlxuICAgKiBUaGUgbGFzdCB2ZWxvY2l0eSBvZiB0aGUgc2Nyb2xsXG4gICAqL1xuICBsYXN0VmVsb2NpdHkgPSAwXG4gIC8qKlxuICAgKiBUaGUgY3VycmVudCB2ZWxvY2l0eSBvZiB0aGUgc2Nyb2xsXG4gICAqL1xuICB2ZWxvY2l0eSA9IDBcbiAgLyoqXG4gICAqIFRoZSBkaXJlY3Rpb24gb2YgdGhlIHNjcm9sbFxuICAgKi9cbiAgZGlyZWN0aW9uOiAxIHwgLTEgfCAwID0gMFxuICAvKipcbiAgICogVGhlIG9wdGlvbnMgcGFzc2VkIHRvIHRoZSBsZW5pcyBpbnN0YW5jZVxuICAgKi9cbiAgb3B0aW9uczogT3B0aW9uYWxQaWNrPFxuICAgIFJlcXVpcmVkPExlbmlzT3B0aW9ucz4sXG4gICAgfCAnZHVyYXRpb24nXG4gICAgfCAnZWFzaW5nJ1xuICAgIHwgJ3ByZXZlbnQnXG4gICAgfCAndmlydHVhbFNjcm9sbCdcbiAgICB8ICdfX2V4cGVyaW1lbnRhbF9fbmFpdmVEaW1lbnNpb25zJ1xuICA+XG4gIC8qKlxuICAgKiBUaGUgdGFyZ2V0IHNjcm9sbCB2YWx1ZVxuICAgKi9cbiAgdGFyZ2V0U2Nyb2xsOiBudW1iZXJcbiAgLyoqXG4gICAqIFRoZSBhbmltYXRlZCBzY3JvbGwgdmFsdWVcbiAgICovXG4gIGFuaW1hdGVkU2Nyb2xsOiBudW1iZXJcblxuICAvLyBUaGVzZSBhcmUgaW5zdGFudGlhdGVkIGhlcmUgYXMgdGhleSBkb24ndCBuZWVkIGluZm9ybWF0aW9uIGZyb20gdGhlIG9wdGlvbnNcbiAgcHJpdmF0ZSByZWFkb25seSBhbmltYXRlID0gbmV3IEFuaW1hdGUoKVxuICBwcml2YXRlIHJlYWRvbmx5IGVtaXR0ZXIgPSBuZXcgRW1pdHRlcigpXG4gIC8vIFRoZXNlIGFyZSBpbnN0YW50aWF0ZWQgaW4gdGhlIGNvbnN0cnVjdG9yIGFzIHRoZXkgbmVlZCBpbmZvcm1hdGlvbiBmcm9tIHRoZSBvcHRpb25zXG4gIHJlYWRvbmx5IGRpbWVuc2lvbnM6IERpbWVuc2lvbnMgLy8gVGhpcyBpcyBub3QgcHJpdmF0ZSBiZWNhdXNlIGl0J3MgdXNlZCBpbiB0aGUgU25hcCBjbGFzc1xuICBwcml2YXRlIHJlYWRvbmx5IHZpcnR1YWxTY3JvbGw6IFZpcnR1YWxTY3JvbGxcblxuICAvKipcbiAgICogVGhlIExlbmlzIGluc3RhbmNlIG1vdW50ZWQgb24gYGVsZW1lbnRgLCBjcmVhdGVkIG1hbnVhbGx5IG9yIGFkb3B0ZWQgdmlhXG4gICAqIGBhbGxvd05lc3RlZFNjcm9sbDogJ3Ntb290aCdgLCBpZiBhbnlcbiAgICpcbiAgICogQHBhcmFtIGVsZW1lbnQgVGhlIHdyYXBwZXIgZWxlbWVudCAodXNlIGBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnRgIGZvciB0aGUgd2luZG93IGluc3RhbmNlKVxuICAgKi9cbiAgc3RhdGljIGdldChlbGVtZW50OiBFbGVtZW50KTogTGVuaXMgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiBpbnN0YW5jZXNSZWdpc3RyeS5nZXQoZWxlbWVudClcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHtcbiAgICB3cmFwcGVyID0gd2luZG93LFxuICAgIGNvbnRlbnQgPSBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQsXG4gICAgZXZlbnRzVGFyZ2V0ID0gd3JhcHBlcixcbiAgICBzbW9vdGhXaGVlbCA9IHRydWUsXG4gICAgc3luY1RvdWNoID0gZmFsc2UsXG4gICAgc3luY1RvdWNoTGVycCA9IDAuMDc1LFxuICAgIHRvdWNoSW5lcnRpYUV4cG9uZW50ID0gMS43LFxuICAgIGR1cmF0aW9uLCAvLyBpbiBzZWNvbmRzXG4gICAgZWFzaW5nLFxuICAgIGxlcnAgPSAwLjEsXG4gICAgaW5maW5pdGUgPSBmYWxzZSxcbiAgICBvcmllbnRhdGlvbiA9ICd2ZXJ0aWNhbCcsIC8vIHZlcnRpY2FsLCBob3Jpem9udGFsXG4gICAgZ2VzdHVyZU9yaWVudGF0aW9uID0gb3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJyA/ICdib3RoJyA6ICd2ZXJ0aWNhbCcsIC8vIHZlcnRpY2FsLCBob3Jpem9udGFsLCBib3RoXG4gICAgdG91Y2hNdWx0aXBsaWVyID0gMSxcbiAgICB3aGVlbE11bHRpcGxpZXIgPSAxLFxuICAgIGF1dG9SZXNpemUgPSB0cnVlLFxuICAgIHByZXZlbnQsXG4gICAgdmlydHVhbFNjcm9sbCxcbiAgICBvdmVyc2Nyb2xsID0gdHJ1ZSxcbiAgICBhdXRvUmFmID0gZmFsc2UsXG4gICAgYW5jaG9ycyA9IGZhbHNlLFxuICAgIGF1dG9Ub2dnbGUgPSBmYWxzZSwgLy8gaHR0cHM6Ly9jYW5pdXNlLmNvbS8/c2VhcmNoPXRyYW5zaXRpb24tYmVoYXZpb3JcbiAgICBhbGxvd05lc3RlZFNjcm9sbCA9IGZhbHNlLFxuICAgIF9fZXhwZXJpbWVudGFsX19uYWl2ZURpbWVuc2lvbnMgPSBmYWxzZSxcbiAgICBuYWl2ZURpbWVuc2lvbnMgPSBfX2V4cGVyaW1lbnRhbF9fbmFpdmVEaW1lbnNpb25zLFxuICAgIHN0b3BJbmVydGlhT25OYXZpZ2F0ZSA9IGZhbHNlLFxuICAgIHJlc3BlY3RSZWR1Y2VkTW90aW9uID0gdHJ1ZSxcbiAgICBzbW9vdGhLZXlib2FyZCA9IGZhbHNlLFxuICB9OiBMZW5pc09wdGlvbnMgPSB7fSkge1xuICAgIC8vIFNldCB2ZXJzaW9uIChkZXByZWNhdGVkKVxuICAgIHdpbmRvdy5sZW5pc1ZlcnNpb24gPSB2ZXJzaW9uXG5cbiAgICBpZiAoIXdpbmRvdy5sZW5pcykge1xuICAgICAgd2luZG93LmxlbmlzID0ge31cbiAgICB9XG5cbiAgICB3aW5kb3cubGVuaXMudmVyc2lvbiA9IHZlcnNpb25cblxuICAgIGlmIChvcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnKSB7XG4gICAgICB3aW5kb3cubGVuaXMuaG9yaXpvbnRhbCA9IHRydWVcbiAgICB9XG5cbiAgICBpZiAoc3luY1RvdWNoID09PSB0cnVlKSB7XG4gICAgICB3aW5kb3cubGVuaXMudG91Y2ggPSB0cnVlXG4gICAgfVxuXG4gICAgdGhpcy5pc0lvcyA9IC8oaVBhZHxpUGhvbmV8aVBvZCkvZy50ZXN0KG5hdmlnYXRvci51c2VyQWdlbnQpXG5cbiAgICAvLyBDaGVjayBpZiB3cmFwcGVyIGlzIDxodG1sPiwgZmFsbGJhY2sgdG8gd2luZG93XG4gICAgaWYgKCF3cmFwcGVyIHx8IHdyYXBwZXIgPT09IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudCkge1xuICAgICAgd3JhcHBlciA9IHdpbmRvd1xuICAgIH1cblxuICAgIC8vIGZsaXAgdG8gZWFzaW5nL3RpbWUgYmFzZWQgYW5pbWF0aW9uIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGVtIGlzIHByb3ZpZGVkXG4gICAgaWYgKHR5cGVvZiBkdXJhdGlvbiA9PT0gJ251bWJlcicgJiYgdHlwZW9mIGVhc2luZyAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgZWFzaW5nID0gZGVmYXVsdEVhc2luZ1xuICAgIH0gZWxzZSBpZiAodHlwZW9mIGVhc2luZyA9PT0gJ2Z1bmN0aW9uJyAmJiB0eXBlb2YgZHVyYXRpb24gIT09ICdudW1iZXInKSB7XG4gICAgICBkdXJhdGlvbiA9IDFcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBvcHRpb25zXG4gICAgdGhpcy5vcHRpb25zID0ge1xuICAgICAgd3JhcHBlcixcbiAgICAgIGNvbnRlbnQsXG4gICAgICBldmVudHNUYXJnZXQsXG4gICAgICBzbW9vdGhXaGVlbCxcbiAgICAgIHN5bmNUb3VjaCxcbiAgICAgIHN5bmNUb3VjaExlcnAsXG4gICAgICB0b3VjaEluZXJ0aWFFeHBvbmVudCxcbiAgICAgIGR1cmF0aW9uLFxuICAgICAgZWFzaW5nLFxuICAgICAgbGVycCxcbiAgICAgIGluZmluaXRlLFxuICAgICAgZ2VzdHVyZU9yaWVudGF0aW9uLFxuICAgICAgb3JpZW50YXRpb24sXG4gICAgICB0b3VjaE11bHRpcGxpZXIsXG4gICAgICB3aGVlbE11bHRpcGxpZXIsXG4gICAgICBhdXRvUmVzaXplLFxuICAgICAgcHJldmVudCxcbiAgICAgIHZpcnR1YWxTY3JvbGwsXG4gICAgICBvdmVyc2Nyb2xsLFxuICAgICAgYXV0b1JhZixcbiAgICAgIGFuY2hvcnMsXG4gICAgICBhdXRvVG9nZ2xlLFxuICAgICAgYWxsb3dOZXN0ZWRTY3JvbGwsXG4gICAgICBuYWl2ZURpbWVuc2lvbnMsXG4gICAgICBzdG9wSW5lcnRpYU9uTmF2aWdhdGUsXG4gICAgICByZXNwZWN0UmVkdWNlZE1vdGlvbixcbiAgICAgIHNtb290aEtleWJvYXJkLFxuICAgIH1cblxuICAgIC8vIFNldHVwIGRpbWVuc2lvbnMgaW5zdGFuY2VcbiAgICB0aGlzLmRpbWVuc2lvbnMgPSBuZXcgRGltZW5zaW9ucyh3cmFwcGVyLCBjb250ZW50LCB7IGF1dG9SZXNpemUgfSlcblxuICAgIC8vIFNldHVwIGNsYXNzIG5hbWVcbiAgICB0aGlzLnVwZGF0ZUNsYXNzTmFtZSgpXG5cbiAgICAvLyBTZXQgdGhlIGluaXRpYWwgc2Nyb2xsIHZhbHVlIGZvciBhbGwgc2Nyb2xsIGluZm9ybWF0aW9uXG4gICAgdGhpcy50YXJnZXRTY3JvbGwgPSB0aGlzLmFuaW1hdGVkU2Nyb2xsID0gdGhpcy5hY3R1YWxTY3JvbGxcblxuICAgIC8vIEFkZCBldmVudCBsaXN0ZW5lcnNcbiAgICB0aGlzLm9wdGlvbnMud3JhcHBlci5hZGRFdmVudExpc3RlbmVyKCdzY3JvbGwnLCB0aGlzLm9uTmF0aXZlU2Nyb2xsKVxuXG4gICAgdGhpcy5vcHRpb25zLndyYXBwZXIuYWRkRXZlbnRMaXN0ZW5lcignc2Nyb2xsZW5kJywgdGhpcy5vblNjcm9sbEVuZCwge1xuICAgICAgY2FwdHVyZTogdHJ1ZSxcbiAgICB9KVxuXG4gICAgaWYgKHRoaXMub3B0aW9ucy5hbmNob3JzIHx8IHRoaXMub3B0aW9ucy5zdG9wSW5lcnRpYU9uTmF2aWdhdGUpIHtcbiAgICAgIHRoaXMub3B0aW9ucy53cmFwcGVyLmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgICAgICdjbGljaycsXG4gICAgICAgIHRoaXMub25DbGljayBhcyBFdmVudExpc3RlbmVyXG4gICAgICApXG4gICAgfVxuXG4gICAgdGhpcy5vcHRpb25zLndyYXBwZXIuYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAgICdwb2ludGVyZG93bicsXG4gICAgICB0aGlzLm9uUG9pbnRlckRvd24gYXMgRXZlbnRMaXN0ZW5lclxuICAgIClcblxuICAgIC8vIFNldHVwIHZpcnR1YWwgc2Nyb2xsIGluc3RhbmNlXG4gICAgdGhpcy52aXJ0dWFsU2Nyb2xsID0gbmV3IFZpcnR1YWxTY3JvbGwoZXZlbnRzVGFyZ2V0IGFzIEhUTUxFbGVtZW50LCB7XG4gICAgICB0b3VjaE11bHRpcGxpZXIsXG4gICAgICB3aGVlbE11bHRpcGxpZXIsXG4gICAgfSlcbiAgICB0aGlzLnZpcnR1YWxTY3JvbGwub24oJ3Njcm9sbCcsIHRoaXMub25WaXJ0dWFsU2Nyb2xsKVxuXG4gICAgaWYgKHRoaXMub3B0aW9ucy5zbW9vdGhLZXlib2FyZCkge1xuICAgICAgLy8gT24gd2luZG93IHdoYXRldmVyIHRoZSB3cmFwcGVyOiB0aGUga2V5IGJlbG9uZ3MgdG8gdGhlIGVsZW1lbnQgdGhhdFxuICAgICAgLy8gaGFzIGZvY3VzLCBhbmQgaXRzIG93biBoYW5kbGVycyBoYXZlIHRvIHJ1biBmaXJzdFxuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bilcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25DYXB0dXJlLCB7XG4gICAgICAgIGNhcHR1cmU6IHRydWUsXG4gICAgICB9KVxuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5vblByZXNzLCB7IGNhcHR1cmU6IHRydWUgfSlcbiAgICB9XG5cbiAgICBpZiAodGhpcy5vcHRpb25zLmF1dG9Ub2dnbGUpIHtcbiAgICAgIHRoaXMuY2hlY2tPdmVyZmxvdygpXG4gICAgICB0aGlzLnJvb3RFbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RyYW5zaXRpb25lbmQnLCB0aGlzLm9uVHJhbnNpdGlvbkVuZClcbiAgICB9XG5cbiAgICBpbnN0YW5jZXNSZWdpc3RyeS5zZXQodGhpcy5yb290RWxlbWVudCwgdGhpcylcbiAgfVxuXG4gIC8qKlxuICAgKiBEZXN0cm95IHRoZSBsZW5pcyBpbnN0YW5jZSwgcmVtb3ZlIGFsbCBldmVudCBsaXN0ZW5lcnMgYW5kIGNsZWFuIHVwIHRoZSBjbGFzcyBuYW1lXG4gICAqL1xuICBkZXN0cm95KCkge1xuICAgIC8vIGFkb3B0ZWQgbmVzdGVkIGluc3RhbmNlcyBsaXZlIGFuZCBkaWUgd2l0aCB0aGVpciBhZG9wdGVyXG4gICAgZm9yIChjb25zdCBjaGlsZCBvZiB0aGlzLm5lc3RlZEluc3RhbmNlcykge1xuICAgICAgY2hpbGQuZGVzdHJveSgpXG4gICAgfVxuICAgIHRoaXMubmVzdGVkSW5zdGFuY2VzLmNsZWFyKClcbiAgICBpZiAoaW5zdGFuY2VzUmVnaXN0cnkuZ2V0KHRoaXMucm9vdEVsZW1lbnQpID09PSB0aGlzKSB7XG4gICAgICBpbnN0YW5jZXNSZWdpc3RyeS5kZWxldGUodGhpcy5yb290RWxlbWVudClcbiAgICB9XG5cbiAgICB0aGlzLmVtaXR0ZXIuZGVzdHJveSgpXG5cbiAgICBpZiAodGhpcy5fcmVzZXRWZWxvY2l0eVRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIGNsZWFyVGltZW91dCh0aGlzLl9yZXNldFZlbG9jaXR5VGltZW91dClcbiAgICAgIHRoaXMuX3Jlc2V0VmVsb2NpdHlUaW1lb3V0ID0gbnVsbFxuICAgIH1cblxuICAgIHRoaXMub3B0aW9ucy53cmFwcGVyLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Njcm9sbCcsIHRoaXMub25OYXRpdmVTY3JvbGwpXG5cbiAgICB0aGlzLm9wdGlvbnMud3JhcHBlci5yZW1vdmVFdmVudExpc3RlbmVyKCdzY3JvbGxlbmQnLCB0aGlzLm9uU2Nyb2xsRW5kLCB7XG4gICAgICBjYXB0dXJlOiB0cnVlLFxuICAgIH0pXG5cbiAgICB0aGlzLm9wdGlvbnMud3JhcHBlci5yZW1vdmVFdmVudExpc3RlbmVyKFxuICAgICAgJ3BvaW50ZXJkb3duJyxcbiAgICAgIHRoaXMub25Qb2ludGVyRG93biBhcyBFdmVudExpc3RlbmVyXG4gICAgKVxuXG4gICAgaWYgKHRoaXMub3B0aW9ucy5hbmNob3JzIHx8IHRoaXMub3B0aW9ucy5zdG9wSW5lcnRpYU9uTmF2aWdhdGUpIHtcbiAgICAgIHRoaXMub3B0aW9ucy53cmFwcGVyLnJlbW92ZUV2ZW50TGlzdGVuZXIoXG4gICAgICAgICdjbGljaycsXG4gICAgICAgIHRoaXMub25DbGljayBhcyBFdmVudExpc3RlbmVyXG4gICAgICApXG4gICAgfVxuXG4gICAgaWYgKHRoaXMub3B0aW9ucy5zbW9vdGhLZXlib2FyZCkge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bilcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25DYXB0dXJlLCB7XG4gICAgICAgIGNhcHR1cmU6IHRydWUsXG4gICAgICB9KVxuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5vblByZXNzLCB7IGNhcHR1cmU6IHRydWUgfSlcbiAgICB9XG5cbiAgICBpZiAodGhpcy5vcHRpb25zLmF1dG9Ub2dnbGUpIHtcbiAgICAgIHRoaXMucm9vdEVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihcbiAgICAgICAgJ3RyYW5zaXRpb25lbmQnLFxuICAgICAgICB0aGlzLm9uVHJhbnNpdGlvbkVuZFxuICAgICAgKVxuICAgIH1cblxuICAgIHRoaXMudmlydHVhbFNjcm9sbC5kZXN0cm95KClcbiAgICB0aGlzLmRpbWVuc2lvbnMuZGVzdHJveSgpXG5cbiAgICB0aGlzLmNsZWFuVXBDbGFzc05hbWUoKVxuXG4gICAgaWYgKHRoaXMuX3JhZklkKSB7XG4gICAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLl9yYWZJZClcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQWRkIGFuIGV2ZW50IGxpc3RlbmVyIGZvciB0aGUgZ2l2ZW4gZXZlbnQgYW5kIGNhbGxiYWNrXG4gICAqXG4gICAqIEBwYXJhbSBldmVudCBFdmVudCBuYW1lXG4gICAqIEBwYXJhbSBjYWxsYmFjayBDYWxsYmFjayBmdW5jdGlvblxuICAgKiBAcmV0dXJucyBVbnN1YnNjcmliZSBmdW5jdGlvblxuICAgKi9cbiAgb24oZXZlbnQ6ICdzY3JvbGwnLCBjYWxsYmFjazogU2Nyb2xsQ2FsbGJhY2spOiAoKSA9PiB2b2lkXG4gIG9uKGV2ZW50OiAndmlydHVhbC1zY3JvbGwnLCBjYWxsYmFjazogVmlydHVhbFNjcm9sbENhbGxiYWNrKTogKCkgPT4gdm9pZFxuICBvbihldmVudDogTGVuaXNFdmVudCwgY2FsbGJhY2s6IFNjcm9sbENhbGxiYWNrIHwgVmlydHVhbFNjcm9sbENhbGxiYWNrKSB7XG4gICAgcmV0dXJuIHRoaXMuZW1pdHRlci5vbihldmVudCwgY2FsbGJhY2sgYXMgKC4uLmFyZ3M6IHVua25vd25bXSkgPT4gdm9pZClcbiAgfVxuXG4gIC8qKlxuICAgKiBSZW1vdmUgYW4gZXZlbnQgbGlzdGVuZXIgZm9yIHRoZSBnaXZlbiBldmVudCBhbmQgY2FsbGJhY2tcbiAgICpcbiAgICogQHBhcmFtIGV2ZW50IEV2ZW50IG5hbWVcbiAgICogQHBhcmFtIGNhbGxiYWNrIENhbGxiYWNrIGZ1bmN0aW9uXG4gICAqL1xuICBvZmYoZXZlbnQ6ICdzY3JvbGwnLCBjYWxsYmFjazogU2Nyb2xsQ2FsbGJhY2spOiB2b2lkXG4gIG9mZihldmVudDogJ3ZpcnR1YWwtc2Nyb2xsJywgY2FsbGJhY2s6IFZpcnR1YWxTY3JvbGxDYWxsYmFjayk6IHZvaWRcbiAgb2ZmKGV2ZW50OiBMZW5pc0V2ZW50LCBjYWxsYmFjazogU2Nyb2xsQ2FsbGJhY2sgfCBWaXJ0dWFsU2Nyb2xsQ2FsbGJhY2spIHtcbiAgICByZXR1cm4gdGhpcy5lbWl0dGVyLm9mZihldmVudCwgY2FsbGJhY2sgYXMgKC4uLmFyZ3M6IHVua25vd25bXSkgPT4gdm9pZClcbiAgfVxuXG4gIHByaXZhdGUgb25TY3JvbGxFbmQgPSAoZTogRXZlbnQgfCBDdXN0b21FdmVudCkgPT4ge1xuICAgIGlmICghKGUgaW5zdGFuY2VvZiBDdXN0b21FdmVudCkpIHtcbiAgICAgIGlmICh0aGlzLmlzU2Nyb2xsaW5nID09PSAnc21vb3RoJyB8fCB0aGlzLmlzU2Nyb2xsaW5nID09PSBmYWxzZSkge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkaXNwYXRjaFNjcm9sbGVuZEV2ZW50ID0gKCkgPT4ge1xuICAgIHRoaXMub3B0aW9ucy53cmFwcGVyLmRpc3BhdGNoRXZlbnQoXG4gICAgICBuZXcgQ3VzdG9tRXZlbnQoJ3Njcm9sbGVuZCcsIHtcbiAgICAgICAgYnViYmxlczogdGhpcy5vcHRpb25zLndyYXBwZXIgPT09IHdpbmRvdyxcbiAgICAgICAgLy8gY2FuY2VsYWJsZTogZmFsc2UsXG4gICAgICAgIGRldGFpbDoge1xuICAgICAgICAgIGxlbmlzU2Nyb2xsRW5kOiB0cnVlLFxuICAgICAgICB9LFxuICAgICAgfSlcbiAgICApXG4gIH1cblxuICBnZXQgb3ZlcmZsb3coKSB7XG4gICAgY29uc3QgcHJvcGVydHkgPSB0aGlzLmlzSG9yaXpvbnRhbCA/ICdvdmVyZmxvdy14JyA6ICdvdmVyZmxvdy15J1xuICAgIHJldHVybiBnZXRDb21wdXRlZFN0eWxlKHRoaXMucm9vdEVsZW1lbnQpW1xuICAgICAgcHJvcGVydHkgYXMga2V5b2YgQ1NTU3R5bGVEZWNsYXJhdGlvblxuICAgIF0gYXMgc3RyaW5nXG4gIH1cblxuICBwcml2YXRlIGNoZWNrT3ZlcmZsb3coKSB7XG4gICAgaWYgKFsnaGlkZGVuJywgJ2NsaXAnXS5pbmNsdWRlcyh0aGlzLm92ZXJmbG93KSkge1xuICAgICAgdGhpcy5pbnRlcm5hbFN0b3AoKVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmludGVybmFsU3RhcnQoKVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25UcmFuc2l0aW9uRW5kID0gKGV2ZW50OiBUcmFuc2l0aW9uRXZlbnQpID0+IHtcbiAgICBpZiAoXG4gICAgICBldmVudC5wcm9wZXJ0eU5hbWU/LmluY2x1ZGVzKCdvdmVyZmxvdycpICYmXG4gICAgICBldmVudC50YXJnZXQgPT09IHRoaXMucm9vdEVsZW1lbnRcbiAgICApIHtcbiAgICAgIHRoaXMuY2hlY2tPdmVyZmxvdygpXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRTY3JvbGwoc2Nyb2xsOiBudW1iZXIpIHtcbiAgICAvLyBiZWhhdmlvcjogJ2luc3RhbnQnIGJ5cGFzc2VzIHRoZSBzY3JvbGwtYmVoYXZpb3IgQ1NTIHByb3BlcnR5XG5cbiAgICBpZiAodGhpcy5pc0hvcml6b250YWwpIHtcbiAgICAgIHRoaXMub3B0aW9ucy53cmFwcGVyLnNjcm9sbFRvKHsgbGVmdDogc2Nyb2xsLCBiZWhhdmlvcjogJ2luc3RhbnQnIH0pXG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3B0aW9ucy53cmFwcGVyLnNjcm9sbFRvKHsgdG9wOiBzY3JvbGwsIGJlaGF2aW9yOiAnaW5zdGFudCcgfSlcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uQ2xpY2sgPSAoZXZlbnQ6IFBvaW50ZXJFdmVudCB8IE1vdXNlRXZlbnQpID0+IHtcbiAgICBjb25zdCBwYXRoID0gZXZlbnQuY29tcG9zZWRQYXRoKClcblxuICAgIC8vIHVybHMgb2YgdGhlIGFuY2hvciBlbGVtZW50cyBpbiB0aGUgcGF0aC4gQW4gaHJlZiB0aGUgVVJMIHBhcnNlciByZWplY3RzXG4gICAgLy8gKGBocmVmPVwiaHR0cDovL1wiYCkgaXMgcmV0dXJuZWQgYXMgd3JpdHRlbiwgYW5kIGBuZXcgVVJMYCB0aHJvd3Mgb24gaXRcbiAgICBjb25zdCBsaW5rRWxlbWVudHNVcmxzID0gcGF0aC5mbGF0TWFwKChub2RlKSA9PiB7XG4gICAgICBpZiAoIShub2RlIGluc3RhbmNlb2YgSFRNTEFuY2hvckVsZW1lbnQgJiYgbm9kZS5ocmVmKSkgcmV0dXJuIFtdXG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gW25ldyBVUkwobm9kZS5ocmVmKV1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm4gW11cbiAgICAgIH1cbiAgICB9KVxuXG4gICAgY29uc3QgY3VycmVudFVybCA9IG5ldyBVUkwod2luZG93LmxvY2F0aW9uLmhyZWYpXG5cbiAgICBpZiAodGhpcy5vcHRpb25zLmFuY2hvcnMpIHtcbiAgICAgIGNvbnN0IGFuY2hvckVsZW1lbnRVcmwgPSBsaW5rRWxlbWVudHNVcmxzLmZpbmQoXG4gICAgICAgICh0YXJnZXRVcmwpID0+XG4gICAgICAgICAgY3VycmVudFVybC5ob3N0ID09PSB0YXJnZXRVcmwuaG9zdCAmJlxuICAgICAgICAgIGN1cnJlbnRVcmwucGF0aG5hbWUgPT09IHRhcmdldFVybC5wYXRobmFtZSAmJlxuICAgICAgICAgIHRhcmdldFVybC5oYXNoXG4gICAgICApXG5cbiAgICAgIGlmIChhbmNob3JFbGVtZW50VXJsKSB7XG4gICAgICAgIGNvbnN0IG9wdGlvbnMgPVxuICAgICAgICAgIHR5cGVvZiB0aGlzLm9wdGlvbnMuYW5jaG9ycyA9PT0gJ29iamVjdCcgJiYgdGhpcy5vcHRpb25zLmFuY2hvcnNcbiAgICAgICAgICAgID8gdGhpcy5vcHRpb25zLmFuY2hvcnNcbiAgICAgICAgICAgIDogdW5kZWZpbmVkXG5cbiAgICAgICAgLy8gc2FtZSBvcmRlciBhcyB0aGUgYnJvd3NlcjogdGhlIGlkIGFzIHdyaXR0ZW4sIHRoZW4gdGhlIGhhc2hcbiAgICAgICAgLy8gcGVyY2VudC1kZWNvZGVkIChlLmcuIGAjZm9vdG5vdGUtJUUyJTgwJUEwYCBmb3IgYGlkPVwiZm9vdG5vdGUt4oCgXCJgKSxcbiAgICAgICAgLy8gd2hlcmUgYSBgJWAgdGhhdCBzdGFydHMgbm8gdmFsaWQgc2VxdWVuY2Ugc3RheXMgYXMgaXQgaXMgKGAjMTAwJWApXG4gICAgICAgIGNvbnN0IHsgaGFzaCB9ID0gYW5jaG9yRWxlbWVudFVybFxuICAgICAgICBjb25zdCB0YXJnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChoYXNoLnNsaWNlKDEpKVxuICAgICAgICAgID8gaGFzaFxuICAgICAgICAgIDogaGFzaC5yZXBsYWNlKC8oPzolW1xcZGEtZl17Mn0pKy9naSwgKHNlcXVlbmNlKSA9PiB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGRlY29kZVVSSUNvbXBvbmVudChzZXF1ZW5jZSlcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHNlcXVlbmNlXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pXG5cbiAgICAgICAgdGhpcy5zY3JvbGxUbyh0YXJnZXQsIG9wdGlvbnMpXG4gICAgICAgIHJldHVyblxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm9wdGlvbnMuc3RvcEluZXJ0aWFPbk5hdmlnYXRlKSB7XG4gICAgICBjb25zdCBoYXNQYWdlTGlua0VsZW1lbnRVcmwgPSBsaW5rRWxlbWVudHNVcmxzLnNvbWUoXG4gICAgICAgICh0YXJnZXRVcmwpID0+XG4gICAgICAgICAgY3VycmVudFVybC5ob3N0ID09PSB0YXJnZXRVcmwuaG9zdCAmJlxuICAgICAgICAgIGN1cnJlbnRVcmwucGF0aG5hbWUgIT09IHRhcmdldFVybC5wYXRobmFtZVxuICAgICAgKVxuXG4gICAgICBpZiAoaGFzUGFnZUxpbmtFbGVtZW50VXJsKSB7XG4gICAgICAgIHRoaXMuaW50ZXJuYWxSZXNldCgpXG4gICAgICAgIHJldHVyblxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyRG93biA9IChldmVudDogUG9pbnRlckV2ZW50IHwgTW91c2VFdmVudCkgPT4ge1xuICAgIGlmIChldmVudC5idXR0b24gPT09IDEpIHtcbiAgICAgIHRoaXMuaW50ZXJuYWxSZXNldCgpXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblByZXNzID0gKGV2ZW50OiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudGFyZ2V0IGluc3RhbmNlb2YgTm9kZSkge1xuICAgICAgdGhpcy5fcHJlc3NlZE5vZGUgPSBuZXcgV2Vha1JlZihldmVudC50YXJnZXQpXG4gICAgfVxuICB9XG5cbiAgLy8gUnVucyBiZWZvcmUgZXZlcnkgb3RoZXIgbGlzdGVuZXIgb2YgdGhlIGtleSwgdG8gbW92ZSBgb25LZXlEb3duYCBiZWhpbmRcbiAgLy8gdGhlIG9uZXMgdGhlIHBhZ2UgaGFzIGFkZGVkIHRvIHdpbmRvdyBzaW5jZTogYSBwYWdlIHRoYXQgaGFuZGxlcyBhIGtleVxuICAvLyB0aGVyZSBoYXMgdG8gYmUgYWJsZSB0byBgcHJldmVudERlZmF1bHQoKWAgaXQgZmlyc3RcbiAgcHJpdmF0ZSBvbktleURvd25DYXB0dXJlID0gKCkgPT4ge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd24pXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bilcbiAgfVxuXG4gIC8vIFR1cm5zIHRoZSBrZXlzIHRoYXQgc2Nyb2xsIGEgcGFnZSBpbnRvIHRoZSBkZWx0YXMgYSB3aGVlbCB3b3VsZCBzZW5kLCBzb1xuICAvLyB0aGV5IGdvIHRocm91Z2ggdGhlIHNhbWUgcGF0aDogbmVzdGVkIHNjcm9sbGVycywgYGRhdGEtbGVuaXMtcHJldmVudGAsXG4gIC8vIGBzdG9wKClgLCBgbG9jaygpYCBhbmQgbGVuaXMvc25hcCBhbGwgYXBwbHkgKGBzbW9vdGhLZXlib2FyZGAgb3B0aW9uKVxuICBwcml2YXRlIG9uS2V5RG93biA9IChldmVudDogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgIC8vIGEgaGFuZGxlciBvZiB0aGUgcGFnZSB0b29rIHRoZSBrZXksIG9yIGl0IGlzIGEgc2hvcnRjdXQgb3IgdGV4dCBpbnB1dFxuICAgIGlmIChcbiAgICAgIGV2ZW50LmRlZmF1bHRQcmV2ZW50ZWQgfHxcbiAgICAgIGV2ZW50LmlzQ29tcG9zaW5nIHx8XG4gICAgICBldmVudC5jdHJsS2V5IHx8XG4gICAgICBldmVudC5hbHRLZXkgfHxcbiAgICAgIGV2ZW50Lm1ldGFLZXlcbiAgICApIHtcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIGxldCBjb21wb3NlZFBhdGggPSBldmVudC5jb21wb3NlZFBhdGgoKVxuXG4gICAgaWYgKHVzZXNLZXkoY29tcG9zZWRQYXRoWzBdLCBldmVudC5rZXkpKSByZXR1cm5cblxuICAgIC8vIFdpdGggbm90aGluZyBmb2N1c2VkLCB0aGUgYnJvd3NlciBzY3JvbGxzIGZyb20gdGhlIGxhc3QgZWxlbWVudCBwcmVzc2VkOlxuICAgIC8vIGEgY2xpY2sgaW5zaWRlIGEgc2Nyb2xsZXIgc2VuZHMgdGhlIGtleXMgdG8gaXRcbiAgICBjb25zdCBwcmVzc2VkTm9kZSA9IHRoaXMuX3ByZXNzZWROb2RlPy5kZXJlZigpXG4gICAgaWYgKGNvbXBvc2VkUGF0aFswXSA9PT0gZG9jdW1lbnQuYm9keSAmJiBwcmVzc2VkTm9kZT8uaXNDb25uZWN0ZWQpIHtcbiAgICAgIGNvbXBvc2VkUGF0aCA9IFtdXG4gICAgICBmb3IgKFxuICAgICAgICBsZXQgbm9kZTogTm9kZSB8IG51bGwgPSBwcmVzc2VkTm9kZTtcbiAgICAgICAgbm9kZTtcbiAgICAgICAgbm9kZSA9IG5vZGUucGFyZW50Tm9kZSA/PyAobm9kZSBhcyBTaGFkb3dSb290KS5ob3N0ID8/IG51bGxcbiAgICAgICkge1xuICAgICAgICBjb21wb3NlZFBhdGgucHVzaChub2RlKVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIHRoZSBrZXkgc2Nyb2xscyBhbm90aGVyIHBhcnQgb2YgdGhlIHBhZ2VcbiAgICBpZiAoIWNvbXBvc2VkUGF0aC5pbmNsdWRlcyh0aGlzLnJvb3RFbGVtZW50KSkgcmV0dXJuXG5cbiAgICAvLyBub3RoaW5nIHRvIHNtb290aDogdGhlIGJyb3dzZXIgc2Nyb2xscyBpbnN0YW50bHlcbiAgICBpZiAodGhpcy5wcmVmZXJzUmVkdWNlZE1vdGlvbikgcmV0dXJuXG5cbiAgICBjb25zdCBkZWx0YSA9IGdldEtleURlbHRhKFxuICAgICAgZXZlbnQsXG4gICAgICB0aGlzLmlzSG9yaXpvbnRhbCA/IHRoaXMuZGltZW5zaW9ucy53aWR0aCA6IHRoaXMuZGltZW5zaW9ucy5oZWlnaHQsXG4gICAgICAvLyB0aGUgdGFyZ2V0IGtlZXBzIGNvdW50aW5nIHBhc3QgdGhlIGxpbWl0IHdoaWxlIGFuIGluZmluaXRlIHNjcm9sbCBydW5zXG4gICAgICB0aGlzLm9wdGlvbnMuaW5maW5pdGVcbiAgICAgICAgPyBtb2R1bG8odGhpcy50YXJnZXRTY3JvbGwsIHRoaXMubGltaXQpXG4gICAgICAgIDogdGhpcy50YXJnZXRTY3JvbGwsXG4gICAgICB0aGlzLmxpbWl0XG4gICAgKVxuICAgIGlmICghZGVsdGEpIHJldHVyblxuXG4gICAgdGhpcy5vblZpcnR1YWxTY3JvbGwoeyAuLi5kZWx0YSwgZXZlbnQgfSwgY29tcG9zZWRQYXRoKVxuICB9XG5cbiAgLy8gaU9TIHJlbmRlcnMgdGV4dC1zZWxlY3Rpb24gaGFuZGxlcyBhdCB0aGUgc3RhcnQgYW5kIGVuZCBwb2ludHMgb2YgdGhlXG4gIC8vIHNlbGVjdGlvbi4gQSB0b3VjaCBzdGFydGluZyB3aXRoaW4gYSBoYW5kbGUtc2l6ZWQgcmFkaXVzIG9mIGVpdGhlciBwb2ludCBpc1xuICAvLyB0aGUgdXNlciBncmFiYmluZyBhIGhhbmRsZSwgbm90IHNjcm9sbGluZy5cbiAgcHJpdmF0ZSBpc1RvdWNoT25TZWxlY3Rpb25IYW5kbGUoZXZlbnQ6IFRvdWNoRXZlbnQpIHtcbiAgICBjb25zdCBzZWxlY3Rpb24gPSB3aW5kb3cuZ2V0U2VsZWN0aW9uKClcbiAgICBpZiAoIXNlbGVjdGlvbiB8fCBzZWxlY3Rpb24uaXNDb2xsYXBzZWQgfHwgc2VsZWN0aW9uLnJhbmdlQ291bnQgPT09IDApXG4gICAgICByZXR1cm4gZmFsc2VcblxuICAgIGNvbnN0IHRvdWNoID0gZXZlbnQudGFyZ2V0VG91Y2hlc1swXSA/PyBldmVudC5jaGFuZ2VkVG91Y2hlc1swXVxuICAgIGlmICghdG91Y2gpIHJldHVybiBmYWxzZVxuXG4gICAgY29uc3QgcmVjdHMgPSBzZWxlY3Rpb24uZ2V0UmFuZ2VBdCgwKS5nZXRDbGllbnRSZWN0cygpXG4gICAgaWYgKHJlY3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIGZhbHNlXG5cbiAgICBjb25zdCBmaXJzdCA9IHJlY3RzWzBdIVxuICAgIGNvbnN0IGxhc3QgPSByZWN0c1tyZWN0cy5sZW5ndGggLSAxXSFcbiAgICBjb25zdCBIQU5ETEVfUkFESVVTID0gNDAgLy8gcHgg4oCUIGhhbmRsZXMgYXJlIGxhcmdlLCBmaW5nZXItc2l6ZWQgdG91Y2ggdGFyZ2V0c1xuXG4gICAgY29uc3QgbmVhclN0YXJ0ID1cbiAgICAgIE1hdGguaHlwb3QodG91Y2guY2xpZW50WCAtIGZpcnN0LmxlZnQsIHRvdWNoLmNsaWVudFkgLSBmaXJzdC50b3ApIDw9XG4gICAgICBIQU5ETEVfUkFESVVTXG4gICAgY29uc3QgbmVhckVuZCA9XG4gICAgICBNYXRoLmh5cG90KHRvdWNoLmNsaWVudFggLSBsYXN0LnJpZ2h0LCB0b3VjaC5jbGllbnRZIC0gbGFzdC5ib3R0b20pIDw9XG4gICAgICBIQU5ETEVfUkFESVVTXG5cbiAgICByZXR1cm4gbmVhclN0YXJ0IHx8IG5lYXJFbmRcbiAgfVxuXG4gIHByaXZhdGUgb25WaXJ0dWFsU2Nyb2xsID0gKFxuICAgIGRhdGE6IFZpcnR1YWxTY3JvbGxEYXRhLFxuICAgIGV2ZW50UGF0aCA9IGRhdGEuZXZlbnQuY29tcG9zZWRQYXRoKClcbiAgKSA9PiB7XG4gICAgaWYgKFxuICAgICAgdHlwZW9mIHRoaXMub3B0aW9ucy52aXJ0dWFsU2Nyb2xsID09PSAnZnVuY3Rpb24nICYmXG4gICAgICB0aGlzLm9wdGlvbnMudmlydHVhbFNjcm9sbChkYXRhKSA9PT0gZmFsc2VcbiAgICApXG4gICAgICByZXR1cm5cblxuICAgIGNvbnN0IHsgZGVsdGFYLCBkZWx0YVksIGV2ZW50IH0gPSBkYXRhXG5cbiAgICB0aGlzLmVtaXR0ZXIuZW1pdCgndmlydHVhbC1zY3JvbGwnLCB7IGRlbHRhWCwgZGVsdGFZLCBldmVudCB9KVxuXG4gICAgLy8ga2VlcCB6b29tIGZlYXR1cmVcbiAgICBpZiAoZXZlbnQuY3RybEtleSkgcmV0dXJuXG4gICAgLy8gQHRzLWV4cGVjdC1lcnJvclxuICAgIGlmIChldmVudC5sZW5pc1N0b3BQcm9wYWdhdGlvbikgcmV0dXJuXG5cbiAgICBjb25zdCBpc1RvdWNoID0gZXZlbnQudHlwZS5pbmNsdWRlcygndG91Y2gnKVxuICAgIGNvbnN0IGlzV2hlZWwgPSBldmVudC50eXBlLmluY2x1ZGVzKCd3aGVlbCcpXG4gICAgY29uc3QgaXNLZXlib2FyZCA9IGV2ZW50LnR5cGUgPT09ICdrZXlkb3duJ1xuXG4gICAgLy8gSWYgdGhlIHRvdWNoIGdyYWJiZWQgYW4gaU9TIHRleHQtc2VsZWN0aW9uIGhhbmRsZSwgbGV0IHRoZSBPUyBhZGp1c3QgdGhlXG4gICAgLy8gc2VsZWN0aW9uIGluc3RlYWQgb2Ygc2Nyb2xsaW5nLiBMYXRjaGVkIG9uIHRvdWNoc3RhcnQsIGhlbGQgdW50aWwgdG91Y2hlbmQuXG4gICAgaWYgKGlzVG91Y2ggJiYgdGhpcy5pc0lvcykge1xuICAgICAgaWYgKGV2ZW50LnR5cGUgPT09ICd0b3VjaHN0YXJ0Jykge1xuICAgICAgICB0aGlzLl9pc0RyYWdnaW5nU2VsZWN0aW9uID0gdGhpcy5pc1RvdWNoT25TZWxlY3Rpb25IYW5kbGUoXG4gICAgICAgICAgZXZlbnQgYXMgVG91Y2hFdmVudFxuICAgICAgICApXG4gICAgICB9XG4gICAgICBpZiAodGhpcy5faXNEcmFnZ2luZ1NlbGVjdGlvbikge1xuICAgICAgICBpZiAoZXZlbnQudHlwZSA9PT0gJ3RvdWNoZW5kJykgdGhpcy5faXNEcmFnZ2luZ1NlbGVjdGlvbiA9IGZhbHNlXG4gICAgICAgIHJldHVyblxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaXNUb3VjaGluZyA9IGV2ZW50LnR5cGUgPT09ICd0b3VjaHN0YXJ0JyB8fCBldmVudC50eXBlID09PSAndG91Y2htb3ZlJ1xuXG4gICAgY29uc3QgaXNDbGlja09yVGFwID0gZGVsdGFYID09PSAwICYmIGRlbHRhWSA9PT0gMFxuXG4gICAgY29uc3QgaXNUYXBUb1N0b3AgPVxuICAgICAgdGhpcy5vcHRpb25zLnN5bmNUb3VjaCAmJlxuICAgICAgaXNUb3VjaCAmJlxuICAgICAgZXZlbnQudHlwZSA9PT0gJ3RvdWNoc3RhcnQnICYmXG4gICAgICBpc0NsaWNrT3JUYXAgJiZcbiAgICAgICF0aGlzLmlzU3RvcHBlZCAmJlxuICAgICAgIXRoaXMuaXNMb2NrZWRcblxuICAgIGlmIChpc1RhcFRvU3RvcCkge1xuICAgICAgdGhpcy5pbnRlcm5hbFJlc2V0KClcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIC8vIGNvbnN0IGlzUHVsbFRvUmVmcmVzaCA9XG4gICAgLy8gICB0aGlzLm9wdGlvbnMuZ2VzdHVyZU9yaWVudGF0aW9uID09PSAndmVydGljYWwnICYmXG4gICAgLy8gICB0aGlzLnNjcm9sbCA9PT0gMCAmJlxuICAgIC8vICAgIXRoaXMub3B0aW9ucy5pbmZpbml0ZSAmJlxuICAgIC8vICAgZGVsdGFZIDw9IDUgLy8gdG91Y2ggcHVsbCB0byByZWZyZXNoLCBub3QgcmVsaWFibGUgeWV0XG5cbiAgICAvLyBtb3N0IGxpa2VseSBhIHRvdWNocGFkIGdlc3R1cmUsIHRoaXMga2VlcCBwcmV2L25leHQgcGFnZSBuYXZpZ2F0aW9uIHdvcmtpbmdcbiAgICBjb25zdCBpc1Vua25vd25HZXN0dXJlID1cbiAgICAgICh0aGlzLm9wdGlvbnMuZ2VzdHVyZU9yaWVudGF0aW9uID09PSAndmVydGljYWwnICYmIGRlbHRhWSA9PT0gMCkgfHxcbiAgICAgICh0aGlzLm9wdGlvbnMuZ2VzdHVyZU9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcgJiYgZGVsdGFYID09PSAwKVxuXG4gICAgY29uc3QgaXNTbW9vdGhOZXN0ZWQgPSB0aGlzLm9wdGlvbnMuYWxsb3dOZXN0ZWRTY3JvbGwgPT09ICdzbW9vdGgnXG5cbiAgICBpZiAoaXNDbGlja09yVGFwKSB7XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICAvLyBXaXRoIGBhbGxvd05lc3RlZFNjcm9sbDogJ3Ntb290aCdgIGFuIG9mZi1heGlzIGdlc3R1cmUgKGUuZy4gYSBob3Jpem9udGFsXG4gICAgLy8gc3dpcGUgb24gYSB2ZXJ0aWNhbCBwYWdlKSBjYW4gYmUgYWltZWQgYXQgYSBuZXN0ZWQgc2Nyb2xsZXIsIHNvIGl0IGhhcyB0b1xuICAgIC8vIHJlYWNoIHRoZSBhZG9wdGlvbiBsb2dpYyBiZWxvdy4gSXQgcmV0dXJucyBlaXRoZXIgd2F5LlxuICAgIGlmIChpc1Vua25vd25HZXN0dXJlICYmICFpc1Ntb290aE5lc3RlZCkge1xuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgY29uc3QgZ2VzdHVyZU9yaWVudGF0aW9uID1cbiAgICAgIE1hdGguYWJzKGRlbHRhWCkgPj0gTWF0aC5hYnMoZGVsdGFZKSA/ICdob3Jpem9udGFsJyA6ICd2ZXJ0aWNhbCdcblxuICAgIC8vIEFuIGFkb3B0ZWQgaW5zdGFuY2Ugb25seSB0YWtlcyBnZXN0dXJlcyBhbG9uZyBpdHMgb3duIGF4aXMuIFRoZSBvdGhlcnNcbiAgICAvLyBnbyB0aHJvdWdoIHVudG91Y2hlZDogbmF0aXZlIHNjcm9sbCwgb3IgdGhlIHBhcmVudCBpbnN0YW5jZS5cbiAgICBpZiAoXG4gICAgICB0aGlzLl9hZG9wdGVyICYmXG4gICAgICBnZXN0dXJlT3JpZW50YXRpb24gIT09ICh0aGlzLmlzSG9yaXpvbnRhbCA/ICdob3Jpem9udGFsJyA6ICd2ZXJ0aWNhbCcpXG4gICAgKSB7XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICAvLyBjYXRjaCBpZiBzY3JvbGxpbmcgb24gbmVzdGVkIHNjcm9sbCBlbGVtZW50c1xuICAgIGNvbnN0IGNvbXBvc2VkUGF0aCA9IGV2ZW50UGF0aC5zbGljZSgwLCBldmVudFBhdGguaW5kZXhPZih0aGlzLnJvb3RFbGVtZW50KSkgLy8gcmVtb3ZlIHBhcmVudHMgZWxlbWVudHNcblxuICAgIGNvbnN0IHByZXZlbnQgPSB0aGlzLm9wdGlvbnMucHJldmVudFxuXG4gICAgY29uc3QgaXNQcmV2ZW50ZWQgPSAobm9kZTogSFRNTEVsZW1lbnQpID0+XG4gICAgICAodHlwZW9mIHByZXZlbnQgPT09ICdmdW5jdGlvbicgJiYgcHJldmVudD8uKG5vZGUpKSB8fFxuICAgICAgbm9kZS5oYXNBdHRyaWJ1dGU/LignZGF0YS1sZW5pcy1wcmV2ZW50JykgfHxcbiAgICAgIChnZXN0dXJlT3JpZW50YXRpb24gPT09ICd2ZXJ0aWNhbCcgJiZcbiAgICAgICAgbm9kZS5oYXNBdHRyaWJ1dGU/LignZGF0YS1sZW5pcy1wcmV2ZW50LXZlcnRpY2FsJykpIHx8XG4gICAgICAoZ2VzdHVyZU9yaWVudGF0aW9uID09PSAnaG9yaXpvbnRhbCcgJiZcbiAgICAgICAgbm9kZS5oYXNBdHRyaWJ1dGU/LignZGF0YS1sZW5pcy1wcmV2ZW50LWhvcml6b250YWwnKSkgfHxcbiAgICAgIChpc1RvdWNoICYmIG5vZGUuaGFzQXR0cmlidXRlPy4oJ2RhdGEtbGVuaXMtcHJldmVudC10b3VjaCcpKSB8fFxuICAgICAgKGlzV2hlZWwgJiYgbm9kZS5oYXNBdHRyaWJ1dGU/LignZGF0YS1sZW5pcy1wcmV2ZW50LXdoZWVsJykpIHx8XG4gICAgICAoaXNLZXlib2FyZCAmJiBub2RlLmhhc0F0dHJpYnV0ZT8uKCdkYXRhLWxlbmlzLXByZXZlbnQta2V5Ym9hcmQnKSlcblxuICAgIGNvbnN0IG5lc3RlZE5vZGUgPSBjb21wb3NlZFBhdGguZmluZChcbiAgICAgIChub2RlKSA9PlxuICAgICAgICBub2RlIGluc3RhbmNlb2YgSFRNTEVsZW1lbnQgJiZcbiAgICAgICAgKGlzUHJldmVudGVkKG5vZGUpIHx8XG4gICAgICAgICAgLy8gYSBrZXkgYWx3YXlzIHN0YXlzIHdpdGggdGhlIHNjcm9sbGVyIGl0IG5hdGl2ZWx5IHNjcm9sbHNcbiAgICAgICAgICAoKHRoaXMub3B0aW9ucy5hbGxvd05lc3RlZFNjcm9sbCB8fCBpc0tleWJvYXJkKSAmJlxuICAgICAgICAgICAgdGhpcy5oYXNOZXN0ZWRTY3JvbGwobm9kZSwge1xuICAgICAgICAgICAgICBkZWx0YVgsXG4gICAgICAgICAgICAgIGRlbHRhWSxcbiAgICAgICAgICAgIH0pKSlcbiAgICApIGFzIEhUTUxFbGVtZW50IHwgdW5kZWZpbmVkXG5cbiAgICBpZiAobmVzdGVkTm9kZSkge1xuICAgICAgLy8gYGFsbG93TmVzdGVkU2Nyb2xsOiAnc21vb3RoJ2A6IG1vdW50IGEgTGVuaXMgaW5zdGFuY2Ugb24gdGhlIG5lc3RlZFxuICAgICAgLy8gc2Nyb2xsZXIgYW5kIGhhbmQgaXQgdGhpcyBnZXN0dXJlLCBzbyBldmVuIHRoZSBmaXJzdCB0aWNrIGlzIHNtb290aC5cbiAgICAgIC8vIEZyb20gdGhlIG5leHQgZ2VzdHVyZSBvbiwgaXRzIG93biBsaXN0ZW5lcnMgcnVuIGZpcnN0IGFuZCBmbGFnIHRoZVxuICAgICAgLy8gZXZlbnQgd2l0aCBgbGVuaXNTdG9wUHJvcGFnYXRpb25gLlxuICAgICAgaWYgKFxuICAgICAgICBpc1Ntb290aE5lc3RlZCAmJlxuICAgICAgICAoKGlzV2hlZWwgJiYgdGhpcy5vcHRpb25zLnNtb290aFdoZWVsKSB8fFxuICAgICAgICAgIChpc1RvdWNoICYmIHRoaXMub3B0aW9ucy5zeW5jVG91Y2gpKSAmJlxuICAgICAgICAvLyBhIHByZXZlbnRlZCBub2RlICh0aGUgc2Nyb2xsZXIgaXRzZWxmIG9yIGFueSBhbmNlc3RvciB1cCB0byB0aGlzXG4gICAgICAgIC8vIGluc3RhbmNlJ3Mgcm9vdCkga2VlcHMgbmF0aXZlIHNjcm9sbFxuICAgICAgICAhY29tcG9zZWRQYXRoXG4gICAgICAgICAgLnNsaWNlKGNvbXBvc2VkUGF0aC5pbmRleE9mKG5lc3RlZE5vZGUpKVxuICAgICAgICAgIC5zb21lKChub2RlKSA9PiBub2RlIGluc3RhbmNlb2YgSFRNTEVsZW1lbnQgJiYgaXNQcmV2ZW50ZWQobm9kZSkpICYmXG4gICAgICAgIHRoaXMuaXNOZXN0ZWRBZG9wdGFibGUobmVzdGVkTm9kZSlcbiAgICAgICkge1xuICAgICAgICB0aGlzLmFkb3B0TmVzdGVkU2Nyb2xsZXIobmVzdGVkTm9kZSwgZGF0YSlcbiAgICAgIH1cbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIGlmIChpc1Vua25vd25HZXN0dXJlKSB7XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICBjb25zdCBpc1Ntb290aCA9XG4gICAgICAodGhpcy5vcHRpb25zLnN5bmNUb3VjaCAmJiBpc1RvdWNoKSB8fFxuICAgICAgKHRoaXMub3B0aW9ucy5zbW9vdGhXaGVlbCAmJiBpc1doZWVsKSB8fFxuICAgICAgaXNLZXlib2FyZCAvLyBrZXlzIG9ubHkgZ2V0IGhlcmUgd2l0aCBgc21vb3RoS2V5Ym9hcmRgXG5cbiAgICAvLyBBIG5hdGl2ZSB0b3VjaCBwYW4gdGhhdCBpcyBhbHJlYWR5IHVuZGVyIHdheSBjYW4ndCBiZSBzdG9wcGVkOiBpdHNcbiAgICAvLyB0b3VjaG1vdmUgZXZlbnRzIGFyZSBub3QgY2FuY2VsYWJsZSwgYW5kIG9uIGlPUyB0aGUgcGFnZSBmb2xsb3dzIHRoZVxuICAgIC8vIGZpbmdlciB3aGF0ZXZlciBpcyB3cml0dGVuIHRvIGl0LiBUaGUgbG9jayB5aWVsZHMgdG8gaXQgaW5zdGVhZCBvZlxuICAgIC8vIGFuaW1hdGluZyBhZ2FpbnN0IHRoZSBmaW5nZXIgKCMzMTUpXG4gICAgY29uc3QgaXNOYXRpdmVQYW4gPVxuICAgICAgIWlzU21vb3RoICYmIGV2ZW50LnR5cGUgPT09ICd0b3VjaG1vdmUnICYmICFldmVudC5jYW5jZWxhYmxlXG5cbiAgICBpZiAodGhpcy5pc1N0b3BwZWQgfHwgKHRoaXMuaXNMb2NrZWQgJiYgIWlzTmF0aXZlUGFuKSkge1xuICAgICAgaWYgKGV2ZW50LmNhbmNlbGFibGUpIHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKSAvLyB0aGlzIHdpbGwgc3RvcCBmb3J3YXJkaW5nIHRoZSBldmVudCB0byB0aGUgcGFyZW50LCB0aGlzIGlzIHByb2JsZW1hdGljXG4gICAgICB9XG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICBpZiAoIWlzU21vb3RoKSB7XG4gICAgICB0aGlzLmlzU2Nyb2xsaW5nID0gJ25hdGl2ZSdcbiAgICAgIC8vIGEgbG9ja2VkIHNjcm9sbFRvIGlzIG92ZXIgd2hlbiBhIG5hdGl2ZSBwYW4gZ2V0cyBoZXJlXG4gICAgICB0aGlzLmlzTG9ja2VkID0gZmFsc2VcbiAgICAgIHRoaXMuYW5pbWF0ZS5zdG9wKClcbiAgICAgIC8vIGEgZ2VzdHVyZSB0aGF0IGRvZXMgbm90IHNjcm9sbCB0aGUgcGFnZSAoYXQgYSBsaW1pdCwgY2FuY2VsbGVkLCBvclxuICAgICAgLy8gYmxvY2tlZCBieSBgdG91Y2gtYWN0aW9uYCkgYnJpbmdzIG5vIG5hdGl2ZSBzY3JvbGwgZXZlbnQgdG8gZW5kIGl0XG4gICAgICB0aGlzLnNldHRsZU5hdGl2ZVNjcm9sbExhdGVyKClcbiAgICAgIC8vIEB0cy1leHBlY3QtZXJyb3JcbiAgICAgIGV2ZW50LmxlbmlzU3RvcFByb3BhZ2F0aW9uID0gdHJ1ZVxuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgbGV0IGRlbHRhID0gZGVsdGFZXG4gICAgaWYgKHRoaXMub3B0aW9ucy5nZXN0dXJlT3JpZW50YXRpb24gPT09ICdib3RoJykge1xuICAgICAgZGVsdGEgPSBNYXRoLmFicyhkZWx0YVkpID4gTWF0aC5hYnMoZGVsdGFYKSA/IGRlbHRhWSA6IGRlbHRhWFxuICAgIH0gZWxzZSBpZiAodGhpcy5vcHRpb25zLmdlc3R1cmVPcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnKSB7XG4gICAgICBkZWx0YSA9IGRlbHRhWFxuICAgIH1cblxuICAgIGlmIChcbiAgICAgICF0aGlzLm9wdGlvbnMub3ZlcnNjcm9sbCB8fFxuICAgICAgdGhpcy5vcHRpb25zLmluZmluaXRlIHx8XG4gICAgICAodGhpcy5vcHRpb25zLndyYXBwZXIgIT09IHdpbmRvdyAmJlxuICAgICAgICB0aGlzLmxpbWl0ID4gMCAmJlxuICAgICAgICAoKHRoaXMuYW5pbWF0ZWRTY3JvbGwgPiAwICYmIHRoaXMuYW5pbWF0ZWRTY3JvbGwgPCB0aGlzLmxpbWl0KSB8fFxuICAgICAgICAgIC8vIGFkb3B0ZWQgaW5zdGFuY2VzIGNhbiBiZSBob3Jpem9udGFsLCBzbyB0aGV5IGNvbXBhcmUgdGhlaXIgb3duXG4gICAgICAgICAgLy8gYXhpczsgb3RoZXJzIGtlZXAgY29tcGFyaW5nIGRlbHRhWSBhcyB0aGV5IGFsd2F5cyBoYXZlXG4gICAgICAgICAgKHRoaXMuYW5pbWF0ZWRTY3JvbGwgPT09IDAgJiYgKHRoaXMuX2Fkb3B0ZXIgPyBkZWx0YSA6IGRlbHRhWSkgPiAwKSB8fFxuICAgICAgICAgICh0aGlzLmFuaW1hdGVkU2Nyb2xsID09PSB0aGlzLmxpbWl0ICYmXG4gICAgICAgICAgICAodGhpcy5fYWRvcHRlciA/IGRlbHRhIDogZGVsdGFZKSA8IDApKSlcbiAgICApIHtcbiAgICAgIC8vIEB0cy1leHBlY3QtZXJyb3JcbiAgICAgIGV2ZW50LmxlbmlzU3RvcFByb3BhZ2F0aW9uID0gdHJ1ZVxuICAgICAgLy8gZXZlbnQuc3RvcFByb3BhZ2F0aW9uKClcbiAgICB9XG5cbiAgICBpZiAoZXZlbnQuY2FuY2VsYWJsZSkge1xuICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKVxuICAgIH1cblxuICAgIGNvbnN0IGlzU3luY1RvdWNoID0gaXNUb3VjaCAmJiB0aGlzLm9wdGlvbnMuc3luY1RvdWNoXG4gICAgY29uc3QgaXNUb3VjaEVuZCA9IGlzVG91Y2ggJiYgZXZlbnQudHlwZSA9PT0gJ3RvdWNoZW5kJ1xuXG4gICAgY29uc3QgaGFzVG91Y2hJbmVydGlhID0gaXNUb3VjaEVuZFxuXG4gICAgaWYgKGhhc1RvdWNoSW5lcnRpYSkge1xuICAgICAgZGVsdGEgPVxuICAgICAgICBNYXRoLnNpZ24oZGVsdGEpICpcbiAgICAgICAgTWF0aC5hYnModGhpcy52ZWxvY2l0eSkgKiogdGhpcy5vcHRpb25zLnRvdWNoSW5lcnRpYUV4cG9uZW50XG4gICAgfVxuXG4gICAgdGhpcy5zY3JvbGxUbyh0aGlzLnRhcmdldFNjcm9sbCArIGRlbHRhLCB7XG4gICAgICBwcm9ncmFtbWF0aWM6IGZhbHNlLFxuICAgICAgLi4uKGlzU3luY1RvdWNoXG4gICAgICAgID8ge1xuICAgICAgICAgICAgbGVycDogaGFzVG91Y2hJbmVydGlhID8gdGhpcy5vcHRpb25zLnN5bmNUb3VjaExlcnAgOiAxLFxuICAgICAgICAgIH1cbiAgICAgICAgOiB7XG4gICAgICAgICAgICBsZXJwOiB0aGlzLm9wdGlvbnMubGVycCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiB0aGlzLm9wdGlvbnMuZHVyYXRpb24sXG4gICAgICAgICAgICBlYXNpbmc6IHRoaXMub3B0aW9ucy5lYXNpbmcsXG4gICAgICAgICAgfSksXG4gICAgfSlcbiAgfVxuXG4gIC8qKlxuICAgKiBGb3JjZSBsZW5pcyB0byByZWNhbGN1bGF0ZSB0aGUgZGltZW5zaW9uc1xuICAgKi9cbiAgcmVzaXplKCkge1xuICAgIHRoaXMuc3dlZXBOZXN0ZWRJbnN0YW5jZXMoKVxuICAgIHRoaXMuZGltZW5zaW9ucy5yZXNpemUoKVxuICAgIHRoaXMuYW5pbWF0ZWRTY3JvbGwgPSB0aGlzLnRhcmdldFNjcm9sbCA9IHRoaXMuYWN0dWFsU2Nyb2xsXG4gICAgdGhpcy5lbWl0KClcbiAgfVxuXG4gIHByaXZhdGUgZW1pdCgpIHtcbiAgICB0aGlzLmVtaXR0ZXIuZW1pdCgnc2Nyb2xsJywgdGhpcylcbiAgfVxuXG4gIHByaXZhdGUgb25OYXRpdmVTY3JvbGwgPSAoKSA9PiB7XG4gICAgaWYgKHRoaXMuX3Jlc2V0VmVsb2NpdHlUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICBjbGVhclRpbWVvdXQodGhpcy5fcmVzZXRWZWxvY2l0eVRpbWVvdXQpXG4gICAgICB0aGlzLl9yZXNldFZlbG9jaXR5VGltZW91dCA9IG51bGxcbiAgICB9XG5cbiAgICBpZiAodGhpcy5fcHJldmVudE5leHROYXRpdmVTY3JvbGxFdmVudCkge1xuICAgICAgdGhpcy5fcHJldmVudE5leHROYXRpdmVTY3JvbGxFdmVudCA9IGZhbHNlXG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc1Njcm9sbGluZyA9PT0gZmFsc2UgfHwgdGhpcy5pc1Njcm9sbGluZyA9PT0gJ25hdGl2ZScpIHtcbiAgICAgIGNvbnN0IGxhc3RTY3JvbGwgPSB0aGlzLmFuaW1hdGVkU2Nyb2xsXG4gICAgICB0aGlzLmFuaW1hdGVkU2Nyb2xsID0gdGhpcy50YXJnZXRTY3JvbGwgPSB0aGlzLmFjdHVhbFNjcm9sbFxuICAgICAgdGhpcy5sYXN0VmVsb2NpdHkgPSB0aGlzLnZlbG9jaXR5XG4gICAgICB0aGlzLnZlbG9jaXR5ID0gdGhpcy5hbmltYXRlZFNjcm9sbCAtIGxhc3RTY3JvbGxcbiAgICAgIHRoaXMuZGlyZWN0aW9uID0gTWF0aC5zaWduKFxuICAgICAgICB0aGlzLmFuaW1hdGVkU2Nyb2xsIC0gbGFzdFNjcm9sbFxuICAgICAgKSBhcyBMZW5pc1snZGlyZWN0aW9uJ11cblxuICAgICAgaWYgKCF0aGlzLmlzU3RvcHBlZCkge1xuICAgICAgICB0aGlzLmlzU2Nyb2xsaW5nID0gJ25hdGl2ZSdcbiAgICAgIH1cblxuICAgICAgdGhpcy5lbWl0KClcblxuICAgICAgLy8gYWxzbyB3aGVuIHRoZSBldmVudCBkaWQgbm90IG1vdmUgTGVuaXMgKGB2ZWxvY2l0eSA9PT0gMGApLCBvclxuICAgICAgLy8gYGlzU2Nyb2xsaW5nYCBzdGF5cyAnbmF0aXZlJyAoIzU1MClcbiAgICAgIHRoaXMuc2V0dGxlTmF0aXZlU2Nyb2xsTGF0ZXIoKVxuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBFbmQgYSBuYXRpdmUgc2Nyb2xsIDQwMG1zIGFmdGVyIHRoZSBsYXN0IG5hdGl2ZSBzY3JvbGwgZXZlbnQgb3JcbiAgICogbm9uLXNtb290aGVkIGdlc3R1cmVcbiAgICovXG4gIHByaXZhdGUgc2V0dGxlTmF0aXZlU2Nyb2xsTGF0ZXIoKSB7XG4gICAgaWYgKHRoaXMuX3Jlc2V0VmVsb2NpdHlUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICBjbGVhclRpbWVvdXQodGhpcy5fcmVzZXRWZWxvY2l0eVRpbWVvdXQpXG4gICAgfVxuXG4gICAgdGhpcy5fcmVzZXRWZWxvY2l0eVRpbWVvdXQgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuX3Jlc2V0VmVsb2NpdHlUaW1lb3V0ID0gbnVsbFxuXG4gICAgICAvLyBhIHNtb290aCBzY3JvbGwgc3RhcnRlZCBzaW5jZSB0aGVuLCBhbmQgaXRzIGNvbXBsZXRpb24gZW5kcyBpdFxuICAgICAgaWYgKHRoaXMuaXNTY3JvbGxpbmcgPT09ICdzbW9vdGgnKSByZXR1cm5cbiAgICAgIC8vIG5vdGhpbmcgdG8gZW5kOiBubyBlbWl0LCBhcyBiZWZvcmUgd2hlbiB0aGUgcGFnZSBkaWQgbm90IG1vdmVcbiAgICAgIGlmICh0aGlzLmlzU2Nyb2xsaW5nID09PSBmYWxzZSAmJiB0aGlzLnZlbG9jaXR5ID09PSAwKSByZXR1cm5cblxuICAgICAgdGhpcy5sYXN0VmVsb2NpdHkgPSB0aGlzLnZlbG9jaXR5XG4gICAgICB0aGlzLnZlbG9jaXR5ID0gMFxuICAgICAgdGhpcy5pc1Njcm9sbGluZyA9IGZhbHNlXG4gICAgICB0aGlzLmVtaXQoKVxuICAgIH0sIDQwMClcbiAgfVxuXG4gIHByaXZhdGUgaW50ZXJuYWxSZXNldCgpIHtcbiAgICB0aGlzLmlzTG9ja2VkID0gZmFsc2VcbiAgICB0aGlzLmlzU2Nyb2xsaW5nID0gZmFsc2VcbiAgICB0aGlzLmFuaW1hdGVkU2Nyb2xsID0gdGhpcy50YXJnZXRTY3JvbGwgPSB0aGlzLmFjdHVhbFNjcm9sbFxuICAgIHRoaXMubGFzdFZlbG9jaXR5ID0gdGhpcy52ZWxvY2l0eSA9IDBcbiAgICB0aGlzLmFuaW1hdGUuc3RvcCgpXG4gIH1cblxuICAvKipcbiAgICogU3RvcCB0aGUgY3VycmVudCBzY3JvbGwgYW5pbWF0aW9uIHdoZXJlIGl0IGlzIGFuZCBzeW5jIExlbmlzIHRvIHRoZSBwYWdlXG4gICAqXG4gICAqIENhbGwgaXQgYmVmb3JlIHNvbWV0aGluZyBlbHNlIHNjcm9sbHMgdGhlIHBhZ2UsIGxpa2UgYSBjbGllbnQtc2lkZSByb3V0ZXJcbiAgICogb24gbmF2aWdhdGlvbiwgc28gTGVuaXMgZG9lc24ndCBjYXJyeSBvbiB0b3dhcmQgaXRzIHByZXZpb3VzIHRhcmdldC5cbiAgICovXG4gIHJlc2V0KCkge1xuICAgIHRoaXMuaW50ZXJuYWxSZXNldCgpXG4gICAgdGhpcy5lbWl0KClcbiAgfVxuXG4gIC8qKlxuICAgKiBTdGFydCBsZW5pcyBzY3JvbGwgYWZ0ZXIgaXQgaGFzIGJlZW4gc3RvcHBlZFxuICAgKi9cbiAgc3RhcnQoKSB7XG4gICAgaWYgKCF0aGlzLmlzU3RvcHBlZCkgcmV0dXJuXG5cbiAgICBpZiAodGhpcy5vcHRpb25zLmF1dG9Ub2dnbGUpIHtcbiAgICAgIHRoaXMucm9vdEVsZW1lbnQuc3R5bGUucmVtb3ZlUHJvcGVydHkoJ292ZXJmbG93JylcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIHRoaXMuaW50ZXJuYWxTdGFydCgpXG4gIH1cblxuICBwcml2YXRlIGludGVybmFsU3RhcnQoKSB7XG4gICAgaWYgKCF0aGlzLmlzU3RvcHBlZCkgcmV0dXJuXG5cbiAgICB0aGlzLmludGVybmFsUmVzZXQoKVxuICAgIHRoaXMuaXNTdG9wcGVkID0gZmFsc2VcbiAgICB0aGlzLmVtaXQoKVxuICB9XG5cbiAgLyoqXG4gICAqIFN0b3AgbGVuaXMgc2Nyb2xsXG4gICAqL1xuICBzdG9wKCkge1xuICAgIGlmICh0aGlzLmlzU3RvcHBlZCkgcmV0dXJuXG5cbiAgICBpZiAodGhpcy5vcHRpb25zLmF1dG9Ub2dnbGUpIHtcbiAgICAgIHRoaXMucm9vdEVsZW1lbnQuc3R5bGUuc2V0UHJvcGVydHkoJ292ZXJmbG93JywgJ2NsaXAnKVxuICAgICAgcmV0dXJuXG4gICAgfVxuXG4gICAgdGhpcy5pbnRlcm5hbFN0b3AoKVxuICB9XG5cbiAgcHJpdmF0ZSBpbnRlcm5hbFN0b3AoKSB7XG4gICAgaWYgKHRoaXMuaXNTdG9wcGVkKSByZXR1cm5cblxuICAgIHRoaXMuaW50ZXJuYWxSZXNldCgpXG4gICAgdGhpcy5pc1N0b3BwZWQgPSB0cnVlXG4gICAgdGhpcy5lbWl0KClcbiAgfVxuXG4gIC8qKlxuICAgKiBCbG9jayB3aGVlbCBhbmQgdG91Y2ggZ2VzdHVyZXMgdW50aWwgYHVubG9jaygpYCwgbGlrZVxuICAgKiBgc2Nyb2xsVG8odGFyZ2V0LCB7IGxvY2s6IHRydWUgfSlgIGRvZXMgZm9yIHRoZSBsZW5ndGggb2YgaXRzIHNjcm9sbFxuICAgKlxuICAgKiBVbmxpa2UgYHN0b3AoKWAsIHRoZSBwYWdlIHN0YXlzIHNjcm9sbGFibGU6IGBzY3JvbGxUb2AgYW5kIG5hdGl2ZSBzY3JvbGxpbmdcbiAgICogKGtleWJvYXJkLCBzY3JvbGxiYXIsIGEgbmF0aXZlIHRvdWNoIHBhbiBhbHJlYWR5IHVuZGVyIHdheSkgc3RpbGwgcnVuLlxuICAgKi9cbiAgbG9jaygpIHtcbiAgICB0aGlzLl9pc01hbnVhbGx5TG9ja2VkID0gdHJ1ZVxuICAgIHRoaXMudXBkYXRlQ2xhc3NOYW1lKClcbiAgfVxuXG4gIC8qKlxuICAgKiBSZWxlYXNlIHRoZSBsb2NrXG4gICAqL1xuICB1bmxvY2soKSB7XG4gICAgdGhpcy5faXNNYW51YWxseUxvY2tlZCA9IGZhbHNlXG4gICAgdGhpcy5faXNMb2NrZWQgPSBmYWxzZVxuICAgIHRoaXMudXBkYXRlQ2xhc3NOYW1lKClcbiAgfVxuXG4gIC8qKlxuICAgKiBSZXF1ZXN0QW5pbWF0aW9uRnJhbWUgZm9yIGxlbmlzXG4gICAqXG4gICAqIEBwYXJhbSB0aW1lIFRoZSB0aW1lIGluIG1zIGZyb20gYW4gZXh0ZXJuYWwgY2xvY2sgbGlrZSBgcmVxdWVzdEFuaW1hdGlvbkZyYW1lYCBvciBUZW1wdXNcbiAgICovXG4gIHJhZiA9ICh0aW1lOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBsYXN0VGltZSA9IHRoaXMudGltZSB8fCB0aW1lXG4gICAgdGhpcy50aW1lID0gdGltZVxuXG4gICAgdGhpcy5hbmltYXRlLmFkdmFuY2UoKHRpbWUgLSBsYXN0VGltZSkgKiAwLjAwMSlcblxuICAgIC8vIGFkdmFuY2UgYWRvcHRlZCBuZXN0ZWQgaW5zdGFuY2VzIG9uIHRoaXMgY2xvY2sgKHRoZXkgbmV2ZXIgb3duIGEgcmFmIGxvb3ApXG4gICAgaWYgKHRoaXMubmVzdGVkSW5zdGFuY2VzLnNpemUgPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIHRoaXMubmVzdGVkSW5zdGFuY2VzKSB7XG4gICAgICAgIGNoaWxkLnRpbWUgPSBsYXN0VGltZVxuICAgICAgICBjaGlsZC5yYWYodGltZSlcbiAgICAgIH1cblxuICAgICAgLy8gZGVzdHJveSBpbnN0YW5jZXMgd2hvc2UgZWxlbWVudCBsZWZ0IHRoZSBET00gKHVubW91bnRlZCBtb2RhbHMsXG4gICAgICAvLyByZWN5Y2xlZCBsaXN0IG5vZGVzKSwgY2hlY2tlZCBhYm91dCBvbmNlIGEgc2Vjb25kXG4gICAgICBpZiAoKyt0aGlzLl9uZXN0ZWRTd2VlcEZyYW1lID49IDYwKSB7XG4gICAgICAgIHRoaXMuX25lc3RlZFN3ZWVwRnJhbWUgPSAwXG4gICAgICAgIHRoaXMuc3dlZXBOZXN0ZWRJbnN0YW5jZXMoKVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm9wdGlvbnMuYXV0b1JhZikge1xuICAgICAgLy8gdGhlIGxvb3Agb25seSBydW5zIHdoaWxlIHNvbWV0aGluZyBhbmltYXRlcywgYHNjcm9sbFRvYCBzdGFydHMgaXQgYWdhaW5cbiAgICAgIHRoaXMuX3JhZklkID0gdGhpcy5pc0FuaW1hdGluZyA/IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLnJhZikgOiBudWxsXG4gICAgfVxuICB9XG5cbiAgLyoqIFdoZXRoZXIgdGhpcyBpbnN0YW5jZSBvciBvbmUgaXQgYWRvcHRlZCBoYXMgYW4gYW5pbWF0aW9uIHJ1bm5pbmcgKi9cbiAgcHJpdmF0ZSBnZXQgaXNBbmltYXRpbmcoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuYW5pbWF0ZS5pc1J1bm5pbmcpIHJldHVybiB0cnVlXG4gICAgZm9yIChjb25zdCBjaGlsZCBvZiB0aGlzLm5lc3RlZEluc3RhbmNlcykge1xuICAgICAgaWYgKGNoaWxkLmlzQW5pbWF0aW5nKSByZXR1cm4gdHJ1ZVxuICAgIH1cbiAgICByZXR1cm4gZmFsc2VcbiAgfVxuXG4gIC8qKiBTdGFydCB0aGUgYGF1dG9SYWZgIGxvb3AgaWYgaXQgaXMgaWRsZSAqL1xuICBwcml2YXRlIHN0YXJ0UmFmKCk6IHZvaWQge1xuICAgIC8vIGFuIGFkb3B0ZWQgaW5zdGFuY2UgcnVucyBvbiBpdHMgYWRvcHRlcidzIGxvb3BcbiAgICBpZiAodGhpcy5fYWRvcHRlcikgcmV0dXJuIHRoaXMuX2Fkb3B0ZXIuc3RhcnRSYWYoKVxuICAgIGlmICghdGhpcy5vcHRpb25zLmF1dG9SYWYgfHwgdGhpcy5fcmFmSWQgIT09IG51bGwpIHJldHVyblxuXG4gICAgdGhpcy5fcmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHRpbWUpID0+IHtcbiAgICAgIC8vIGNvdW50IG9uZSA2MEh6IGZyYW1lIGluc3RlYWQgb2YgdGhlIHRpbWUgc3BlbnQgaWRsZSwgd2hpY2ggd291bGRcbiAgICAgIC8vIG1ha2UgdGhlIGFuaW1hdGlvbiBqdW1wXG4gICAgICB0aGlzLnRpbWUgPSB0aW1lIC0gMTAwMCAvIDYwXG4gICAgICB0aGlzLnJhZih0aW1lKVxuICAgIH0pXG4gIH1cblxuICAvKipcbiAgICogU2Nyb2xsIHRvIGEgdGFyZ2V0IHZhbHVlXG4gICAqXG4gICAqIEBwYXJhbSB0YXJnZXQgVGhlIHRhcmdldCB2YWx1ZSB0byBzY3JvbGwgdG9cbiAgICogQHBhcmFtIG9wdGlvbnMgVGhlIG9wdGlvbnMgZm9yIHRoZSBzY3JvbGxcbiAgICpcbiAgICogQGV4YW1wbGVcbiAgICogbGVuaXMuc2Nyb2xsVG8oMTAwLCB7XG4gICAqICAgb2Zmc2V0OiAxMDAsXG4gICAqICAgZHVyYXRpb246IDEsXG4gICAqICAgZWFzaW5nOiAodCkgPT4gMSAtIE1hdGguY29zKCh0ICogTWF0aC5QSSkgLyAyKSxcbiAgICogICBsZXJwOiAwLjEsXG4gICAqICAgb25TdGFydDogKCkgPT4ge1xuICAgKiAgICAgY29uc29sZS5sb2coJ29uU3RhcnQnKVxuICAgKiAgIH0sXG4gICAqICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgKiAgICAgY29uc29sZS5sb2coJ29uQ29tcGxldGUnKVxuICAgKiAgIH0sXG4gICAqIH0pXG4gICAqL1xuICBzY3JvbGxUbyhcbiAgICBfdGFyZ2V0OiBudW1iZXIgfCBzdHJpbmcgfCBFbGVtZW50LFxuICAgIHtcbiAgICAgIG9mZnNldCA9IDAsXG4gICAgICBpbW1lZGlhdGUgPSBmYWxzZSxcbiAgICAgIGxvY2sgPSBmYWxzZSxcbiAgICAgIHByb2dyYW1tYXRpYyA9IHRydWUsIC8vIGNhbGxlZCBmcm9tIG91dHNpZGUgb2YgdGhlIGNsYXNzXG4gICAgICBsZXJwID0gcHJvZ3JhbW1hdGljID8gdGhpcy5vcHRpb25zLmxlcnAgOiB1bmRlZmluZWQsXG4gICAgICBkdXJhdGlvbiA9IHByb2dyYW1tYXRpYyA/IHRoaXMub3B0aW9ucy5kdXJhdGlvbiA6IHVuZGVmaW5lZCxcbiAgICAgIGVhc2luZyA9IHByb2dyYW1tYXRpYyA/IHRoaXMub3B0aW9ucy5lYXNpbmcgOiB1bmRlZmluZWQsXG4gICAgICBvblN0YXJ0LFxuICAgICAgb25Db21wbGV0ZSxcbiAgICAgIGZvcmNlID0gZmFsc2UsIC8vIHNjcm9sbCBldmVuIGlmIHN0b3BwZWRcbiAgICAgIHVzZXJEYXRhLFxuICAgIH06IFNjcm9sbFRvT3B0aW9ucyA9IHt9XG4gICkge1xuICAgIGlmICh0aGlzLnByZWZlcnNSZWR1Y2VkTW90aW9uKSB7XG4gICAgICBpZiAocHJvZ3JhbW1hdGljKSB7XG4gICAgICAgIC8vIGp1bXAgY3V0IGluc3RlYWQgb2YgYW5pbWF0aW9uXG4gICAgICAgIGltbWVkaWF0ZSA9IHRydWVcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIDE6MSBpbnB1dCB0cmFja2luZywgc2FtZSBtZWNoYW5pc20gYXMgc3luY1RvdWNoIGZpbmdlciB0cmFja2luZ1xuICAgICAgICBsZXJwID0gMVxuICAgICAgICBkdXJhdGlvbiA9IHVuZGVmaW5lZFxuICAgICAgICBlYXNpbmcgPSB1bmRlZmluZWRcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBhIGxvY2tlZCBzY3JvbGxUbyBpZ25vcmVzIHRoZSBuZXh0IG9uZXMsIGBsb2NrKClgIG9ubHkgYmxvY2tzIGdlc3R1cmVzXG4gICAgaWYgKCh0aGlzLmlzU3RvcHBlZCB8fCB0aGlzLl9pc0xvY2tlZCkgJiYgIWZvcmNlKSByZXR1cm5cblxuICAgIGxldCB0YXJnZXQ6IG51bWJlciB8IHN0cmluZyB8IEVsZW1lbnQgPSBfdGFyZ2V0XG4gICAgbGV0IGFkanVzdGVkT2Zmc2V0ID0gb2Zmc2V0XG5cbiAgICAvLyBrZXl3b3Jkc1xuICAgIGlmIChcbiAgICAgIHR5cGVvZiB0YXJnZXQgPT09ICdzdHJpbmcnICYmXG4gICAgICBbJ3RvcCcsICdsZWZ0JywgJ3N0YXJ0JywgJyMnXS5pbmNsdWRlcyh0YXJnZXQpXG4gICAgKSB7XG4gICAgICB0YXJnZXQgPSAwXG4gICAgfSBlbHNlIGlmIChcbiAgICAgIHR5cGVvZiB0YXJnZXQgPT09ICdzdHJpbmcnICYmXG4gICAgICBbJ2JvdHRvbScsICdyaWdodCcsICdlbmQnXS5pbmNsdWRlcyh0YXJnZXQpXG4gICAgKSB7XG4gICAgICB0YXJnZXQgPSB0aGlzLmxpbWl0XG4gICAgfSBlbHNlIHtcbiAgICAgIGxldCBub2RlOiBFbGVtZW50IHwgbnVsbCA9IG51bGxcblxuICAgICAgaWYgKHR5cGVvZiB0YXJnZXQgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIC8vIGdldEVsZW1lbnRCeUlkIGFjY2VwdHMgYW55IHZhbGlkIEhUTUwgaWQgKGUuZy4gYCNmb290bm90ZS3igKBgKSxcbiAgICAgICAgLy8gcXVlcnlTZWxlY3RvciB3b3VsZCByZWplY3QgaXQgYXMgYW4gaW52YWxpZCBDU1Mgc2VsZWN0b3JcbiAgICAgICAgbm9kZSA9IHRhcmdldC5zdGFydHNXaXRoKCcjJylcbiAgICAgICAgICA/IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKHRhcmdldC5zbGljZSgxKSlcbiAgICAgICAgICA6IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IodGFyZ2V0KVxuXG4gICAgICAgIGlmICghbm9kZSkge1xuICAgICAgICAgIGlmICh0YXJnZXQgPT09ICcjdG9wJykge1xuICAgICAgICAgICAgdGFyZ2V0ID0gMFxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zb2xlLndhcm4oJ0xlbmlzOiBUYXJnZXQgbm90IGZvdW5kJywgdGFyZ2V0KVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFbGVtZW50KSB7XG4gICAgICAgIC8vIE5vZGUgZWxlbWVudFxuICAgICAgICBub2RlID0gdGFyZ2V0XG4gICAgICB9XG5cbiAgICAgIGlmIChub2RlKSB7XG4gICAgICAgIGlmICh0aGlzLm9wdGlvbnMud3JhcHBlciAhPT0gd2luZG93KSB7XG4gICAgICAgICAgLy8gbmVzdGVkIHNjcm9sbCBvZmZzZXQgY29ycmVjdGlvblxuICAgICAgICAgIGNvbnN0IHdyYXBwZXJSZWN0ID0gdGhpcy5yb290RWxlbWVudC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKVxuICAgICAgICAgIGFkanVzdGVkT2Zmc2V0IC09IHRoaXMuaXNIb3Jpem9udGFsXG4gICAgICAgICAgICA/IHdyYXBwZXJSZWN0LmxlZnRcbiAgICAgICAgICAgIDogd3JhcHBlclJlY3QudG9wXG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCByZWN0ID0gbm9kZS5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKVxuXG4gICAgICAgIC8vIEFjY291bnQgZm9yIHNjcm9sbC1tYXJnaW4gQ1NTIHByb3BlcnR5IG9uIHRoZSB0YXJnZXQgZWxlbWVudFxuICAgICAgICBjb25zdCB0YXJnZXRTdHlsZSA9IGdldENvbXB1dGVkU3R5bGUobm9kZSlcbiAgICAgICAgY29uc3Qgc2Nyb2xsTWFyZ2luID0gdGhpcy5pc0hvcml6b250YWxcbiAgICAgICAgICA/IE51bWJlci5wYXJzZUZsb2F0KHRhcmdldFN0eWxlLnNjcm9sbE1hcmdpbkxlZnQpXG4gICAgICAgICAgOiBOdW1iZXIucGFyc2VGbG9hdCh0YXJnZXRTdHlsZS5zY3JvbGxNYXJnaW5Ub3ApXG5cbiAgICAgICAgLy8gQWNjb3VudCBmb3Igc2Nyb2xsLXBhZGRpbmcgQ1NTIHByb3BlcnR5IG9uIHRoZSBzY3JvbGwgY29udGFpbmVyXG4gICAgICAgIGNvbnN0IGNvbnRhaW5lclN0eWxlID0gZ2V0Q29tcHV0ZWRTdHlsZSh0aGlzLnJvb3RFbGVtZW50KVxuICAgICAgICBjb25zdCBzY3JvbGxQYWRkaW5nID0gdGhpcy5pc0hvcml6b250YWxcbiAgICAgICAgICA/IE51bWJlci5wYXJzZUZsb2F0KGNvbnRhaW5lclN0eWxlLnNjcm9sbFBhZGRpbmdMZWZ0KVxuICAgICAgICAgIDogTnVtYmVyLnBhcnNlRmxvYXQoY29udGFpbmVyU3R5bGUuc2Nyb2xsUGFkZGluZ1RvcClcblxuICAgICAgICB0YXJnZXQgPVxuICAgICAgICAgICh0aGlzLmlzSG9yaXpvbnRhbCA/IHJlY3QubGVmdCA6IHJlY3QudG9wKSArXG4gICAgICAgICAgdGhpcy5hbmltYXRlZFNjcm9sbCAtXG4gICAgICAgICAgKE51bWJlci5pc05hTihzY3JvbGxNYXJnaW4pID8gMCA6IHNjcm9sbE1hcmdpbikgLVxuICAgICAgICAgIChOdW1iZXIuaXNOYU4oc2Nyb2xsUGFkZGluZykgPyAwIDogc2Nyb2xsUGFkZGluZylcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodHlwZW9mIHRhcmdldCAhPT0gJ251bWJlcicpIHJldHVyblxuXG4gICAgdGFyZ2V0ICs9IGFkanVzdGVkT2Zmc2V0XG4gICAgLy8gdGFyZ2V0ID0gTWF0aC5yb3VuZCh0YXJnZXQpXG5cbiAgICBpZiAodGhpcy5vcHRpb25zLmluZmluaXRlKSB7XG4gICAgICBpZiAocHJvZ3JhbW1hdGljKSB7XG4gICAgICAgIHRoaXMudGFyZ2V0U2Nyb2xsID0gdGhpcy5hbmltYXRlZFNjcm9sbCA9IHRoaXMuc2Nyb2xsXG5cbiAgICAgICAgY29uc3QgZGlzdGFuY2UgPSB0YXJnZXQgLSB0aGlzLmFuaW1hdGVkU2Nyb2xsXG5cbiAgICAgICAgaWYgKGRpc3RhbmNlID4gdGhpcy5saW1pdCAvIDIpIHtcbiAgICAgICAgICB0YXJnZXQgLT0gdGhpcy5saW1pdFxuICAgICAgICB9IGVsc2UgaWYgKGRpc3RhbmNlIDwgLXRoaXMubGltaXQgLyAyKSB7XG4gICAgICAgICAgdGFyZ2V0ICs9IHRoaXMubGltaXRcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0YXJnZXQgPSBjbGFtcCgwLCB0YXJnZXQsIHRoaXMubGltaXQpXG4gICAgfVxuXG4gICAgaWYgKHRhcmdldCA9PT0gdGhpcy50YXJnZXRTY3JvbGwpIHtcbiAgICAgIG9uU3RhcnQ/Lih0aGlzKVxuICAgICAgb25Db21wbGV0ZT8uKHRoaXMpXG4gICAgICByZXR1cm5cbiAgICB9XG5cbiAgICB0aGlzLnVzZXJEYXRhID0gdXNlckRhdGEgPz8ge31cblxuICAgIGlmIChpbW1lZGlhdGUpIHtcbiAgICAgIHRoaXMuYW5pbWF0ZWRTY3JvbGwgPSB0aGlzLnRhcmdldFNjcm9sbCA9IHRhcmdldFxuICAgICAgdGhpcy5zZXRTY3JvbGwodGhpcy5zY3JvbGwpXG4gICAgICB0aGlzLmludGVybmFsUmVzZXQoKVxuICAgICAgdGhpcy5wcmV2ZW50TmV4dE5hdGl2ZVNjcm9sbEV2ZW50KClcbiAgICAgIHRoaXMuZW1pdCgpXG4gICAgICBvbkNvbXBsZXRlPy4odGhpcylcbiAgICAgIHRoaXMudXNlckRhdGEgPSB7fVxuXG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4ge1xuICAgICAgICB0aGlzLmRpc3BhdGNoU2Nyb2xsZW5kRXZlbnQoKVxuICAgICAgfSlcbiAgICAgIHJldHVyblxuICAgIH1cblxuICAgIGlmICghcHJvZ3JhbW1hdGljKSB7XG4gICAgICB0aGlzLnRhcmdldFNjcm9sbCA9IHRhcmdldFxuICAgIH1cblxuICAgIC8vIGZsaXAgdG8gZWFzaW5nL3RpbWUgYmFzZWQgYW5pbWF0aW9uIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGVtIGlzIHByb3ZpZGVkXG4gICAgaWYgKHR5cGVvZiBkdXJhdGlvbiA9PT0gJ251bWJlcicgJiYgdHlwZW9mIGVhc2luZyAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgZWFzaW5nID0gZGVmYXVsdEVhc2luZ1xuICAgIH0gZWxzZSBpZiAodHlwZW9mIGVhc2luZyA9PT0gJ2Z1bmN0aW9uJyAmJiB0eXBlb2YgZHVyYXRpb24gIT09ICdudW1iZXInKSB7XG4gICAgICBkdXJhdGlvbiA9IDFcbiAgICB9XG5cbiAgICB0aGlzLmFuaW1hdGUuZnJvbVRvKHRoaXMuYW5pbWF0ZWRTY3JvbGwsIHRhcmdldCwge1xuICAgICAgZHVyYXRpb24sXG4gICAgICBlYXNpbmcsXG4gICAgICBsZXJwLFxuICAgICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgICAvLyBzdGFydGVkXG4gICAgICAgIGlmIChsb2NrKSB0aGlzLmlzTG9ja2VkID0gdHJ1ZVxuICAgICAgICB0aGlzLmlzU2Nyb2xsaW5nID0gJ3Ntb290aCdcbiAgICAgICAgb25TdGFydD8uKHRoaXMpXG4gICAgICB9LFxuICAgICAgb25VcGRhdGU6ICh2YWx1ZTogbnVtYmVyLCBjb21wbGV0ZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgdGhpcy5pc1Njcm9sbGluZyA9ICdzbW9vdGgnXG5cbiAgICAgICAgLy8gdXBkYXRlZFxuICAgICAgICB0aGlzLmxhc3RWZWxvY2l0eSA9IHRoaXMudmVsb2NpdHlcbiAgICAgICAgdGhpcy52ZWxvY2l0eSA9IHZhbHVlIC0gdGhpcy5hbmltYXRlZFNjcm9sbFxuICAgICAgICB0aGlzLmRpcmVjdGlvbiA9IE1hdGguc2lnbih0aGlzLnZlbG9jaXR5KSBhcyBMZW5pc1snZGlyZWN0aW9uJ11cblxuICAgICAgICB0aGlzLmFuaW1hdGVkU2Nyb2xsID0gdmFsdWVcbiAgICAgICAgdGhpcy5zZXRTY3JvbGwodGhpcy5zY3JvbGwpXG5cbiAgICAgICAgaWYgKHByb2dyYW1tYXRpYykge1xuICAgICAgICAgIC8vIHdoZWVsIGR1cmluZyBwcm9ncmFtbWF0aWMgc2hvdWxkIHN0b3AgaXRcbiAgICAgICAgICB0aGlzLnRhcmdldFNjcm9sbCA9IHZhbHVlXG4gICAgICAgIH1cblxuICAgICAgICBpZiAoIWNvbXBsZXRlZCkgdGhpcy5lbWl0KClcblxuICAgICAgICBpZiAoY29tcGxldGVkKSB7XG4gICAgICAgICAgdGhpcy5pbnRlcm5hbFJlc2V0KClcbiAgICAgICAgICB0aGlzLmVtaXQoKVxuICAgICAgICAgIG9uQ29tcGxldGU/Lih0aGlzKVxuICAgICAgICAgIHRoaXMudXNlckRhdGEgPSB7fVxuXG4gICAgICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuZGlzcGF0Y2hTY3JvbGxlbmRFdmVudCgpXG4gICAgICAgICAgfSlcblxuICAgICAgICAgIC8vIGF2b2lkIGVtaXR0aW5nIGV2ZW50IHR3aWNlXG4gICAgICAgICAgdGhpcy5wcmV2ZW50TmV4dE5hdGl2ZVNjcm9sbEV2ZW50KClcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KVxuXG4gICAgdGhpcy5zdGFydFJhZigpXG4gIH1cblxuICBwcml2YXRlIHByZXZlbnROZXh0TmF0aXZlU2Nyb2xsRXZlbnQoKSB7XG4gICAgdGhpcy5fcHJldmVudE5leHROYXRpdmVTY3JvbGxFdmVudCA9IHRydWVcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB7XG4gICAgICB0aGlzLl9wcmV2ZW50TmV4dE5hdGl2ZVNjcm9sbEV2ZW50ID0gZmFsc2VcbiAgICB9KVxuICB9XG5cbiAgLyoqXG4gICAqIERlc3Ryb3kgYWRvcHRlZCBpbnN0YW5jZXMgd2hvc2UgZWxlbWVudCBsZWZ0IHRoZSBET00uIGBkZXN0cm95YCBjYXNjYWRlcyxcbiAgICogc28gdGhlIGFkb3B0ZWQgaW5zdGFuY2VzIG9mIGFuIHVubW91bnRlZCBzdWJ0cmVlIGdvIHdpdGggaXQuXG4gICAqL1xuICBwcml2YXRlIHN3ZWVwTmVzdGVkSW5zdGFuY2VzKCkge1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgdGhpcy5uZXN0ZWRJbnN0YW5jZXMpIHtcbiAgICAgIGlmICghY2hpbGQucm9vdEVsZW1lbnQuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgdGhpcy5uZXN0ZWRJbnN0YW5jZXMuZGVsZXRlKGNoaWxkKVxuICAgICAgICBjaGlsZC5kZXN0cm95KClcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKiogV2hldGhlciBhIG5lc3RlZCBzY3JvbGxlciBjYW4gYmUgYWRvcHRlZCBieSBgYWxsb3dOZXN0ZWRTY3JvbGw6ICdzbW9vdGgnYCAqL1xuICBwcml2YXRlIGlzTmVzdGVkQWRvcHRhYmxlKGVsZW1lbnQ6IEhUTUxFbGVtZW50KSB7XG4gICAgLy8gb25lIGluc3RhbmNlIHBlciBlbGVtZW50LCBtYW51YWwgaW5zdGFuY2VzIGluY2x1ZGVkXG4gICAgaWYgKGluc3RhbmNlc1JlZ2lzdHJ5LmhhcyhlbGVtZW50KSkgcmV0dXJuIGZhbHNlXG4gICAgLy8gZm9ybSBmaWVsZHMgYW5kIGVkaXRhYmxlIGNvbnRlbnQga2VlcCB0aGVpciBuYXRpdmUgc2Nyb2xsXG4gICAgaWYgKFxuICAgICAgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHxcbiAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8XG4gICAgICBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHxcbiAgICAgIGVsZW1lbnQuaXNDb250ZW50RWRpdGFibGVcbiAgICApXG4gICAgICByZXR1cm4gZmFsc2VcblxuICAgIHJldHVybiB0cnVlXG4gIH1cblxuICAvKipcbiAgICogYGFsbG93TmVzdGVkU2Nyb2xsOiAnc21vb3RoJ2A6IG1vdW50IGEgTGVuaXMgaW5zdGFuY2Ugb24gdGhlIG5lc3RlZCBzY3JvbGxlclxuICAgKiB0aGUgdXNlciBqdXN0IHNjcm9sbGVkLCB3aXRoIHRoaXMgaW5zdGFuY2UncyBjb25maWcgKGluY2x1ZGluZ1xuICAgKiBgYWxsb3dOZXN0ZWRTY3JvbGxgLCBzbyBpdCByZWN1cnNlcyksIGFuZCBoYW5kIGl0IHRoZSBpbi1mbGlnaHQgZ2VzdHVyZS5cbiAgICogVGhlIGNoaWxkIGlzIGFkdmFuY2VkIGJ5IHRoaXMgaW5zdGFuY2UncyByYWYgYW5kIGRlc3Ryb3llZCB3aXRoIGl0LlxuICAgKi9cbiAgcHJpdmF0ZSBhZG9wdE5lc3RlZFNjcm9sbGVyKGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBkYXRhOiBWaXJ0dWFsU2Nyb2xsRGF0YSkge1xuICAgIC8vIG9yaWVudGF0aW9uIGNvbWVzIGZyb20gdGhlIGVsZW1lbnQncyBzY3JvbGxhYmxlIGF4aXMsIG5vdCB0aGUgcGFyZW50LlxuICAgIC8vIEFuIGVsZW1lbnQgc2Nyb2xsYWJsZSBib3RoIHdheXMgaXMgc21vb3RoZWQgdmVydGljYWxseTsgaXRzIGhvcml6b250YWxcbiAgICAvLyBnZXN0dXJlcyBzdGF5IG5hdGl2ZS5cbiAgICBjb25zdCBzdHlsZSA9IGdldENvbXB1dGVkU3R5bGUoZWxlbWVudClcbiAgICBjb25zdCBpc1Njcm9sbGFibGVYID1cbiAgICAgIFsnYXV0bycsICdvdmVybGF5JywgJ3Njcm9sbCddLmluY2x1ZGVzKHN0eWxlLm92ZXJmbG93WCkgJiZcbiAgICAgIGVsZW1lbnQuc2Nyb2xsV2lkdGggPiBlbGVtZW50LmNsaWVudFdpZHRoXG4gICAgY29uc3QgaXNTY3JvbGxhYmxlWSA9XG4gICAgICBbJ2F1dG8nLCAnb3ZlcmxheScsICdzY3JvbGwnXS5pbmNsdWRlcyhzdHlsZS5vdmVyZmxvd1kpICYmXG4gICAgICBlbGVtZW50LnNjcm9sbEhlaWdodCA+IGVsZW1lbnQuY2xpZW50SGVpZ2h0XG4gICAgY29uc3Qgb3JpZW50YXRpb24gPVxuICAgICAgaXNTY3JvbGxhYmxlWCAmJiAhaXNTY3JvbGxhYmxlWSA/ICdob3Jpem9udGFsJyA6ICd2ZXJ0aWNhbCdcblxuICAgIC8vIHRoZSBjb25zdHJ1Y3RvciBzZXRzIHRoaXMgZ2xvYmFsIGZvciBob3Jpem9udGFsIGluc3RhbmNlczsgYW4gYWRvcHRlZFxuICAgIC8vIGNhcm91c2VsIHNob3VsZCBub3QgbWFyayB0aGUgcGFnZSBhcyBob3Jpem9udGFsXG4gICAgY29uc3QgaXNQYWdlSG9yaXpvbnRhbCA9IHdpbmRvdy5sZW5pcz8uaG9yaXpvbnRhbFxuXG4gICAgY29uc3QgY2hpbGQgPSBuZXcgTGVuaXMoe1xuICAgICAgd3JhcHBlcjogZWxlbWVudCxcbiAgICAgIGNvbnRlbnQ6IGVsZW1lbnQuZmlyc3RFbGVtZW50Q2hpbGQgPz8gZWxlbWVudCxcbiAgICAgIGV2ZW50c1RhcmdldDogZWxlbWVudCxcbiAgICAgIG9yaWVudGF0aW9uLFxuICAgICAgZ2VzdHVyZU9yaWVudGF0aW9uOiBvcmllbnRhdGlvbixcbiAgICAgIHNtb290aFdoZWVsOiB0aGlzLm9wdGlvbnMuc21vb3RoV2hlZWwsXG4gICAgICBzeW5jVG91Y2g6IHRoaXMub3B0aW9ucy5zeW5jVG91Y2gsXG4gICAgICBzeW5jVG91Y2hMZXJwOiB0aGlzLm9wdGlvbnMuc3luY1RvdWNoTGVycCxcbiAgICAgIHRvdWNoSW5lcnRpYUV4cG9uZW50OiB0aGlzLm9wdGlvbnMudG91Y2hJbmVydGlhRXhwb25lbnQsXG4gICAgICBkdXJhdGlvbjogdGhpcy5vcHRpb25zLmR1cmF0aW9uLFxuICAgICAgZWFzaW5nOiB0aGlzLm9wdGlvbnMuZWFzaW5nLFxuICAgICAgbGVycDogdGhpcy5vcHRpb25zLmxlcnAsXG4gICAgICB0b3VjaE11bHRpcGxpZXI6IHRoaXMub3B0aW9ucy50b3VjaE11bHRpcGxpZXIsXG4gICAgICB3aGVlbE11bHRpcGxpZXI6IHRoaXMub3B0aW9ucy53aGVlbE11bHRpcGxpZXIsXG4gICAgICBhdXRvUmVzaXplOiB0aGlzLm9wdGlvbnMuYXV0b1Jlc2l6ZSxcbiAgICAgIHByZXZlbnQ6IHRoaXMub3B0aW9ucy5wcmV2ZW50LFxuICAgICAgb3ZlcnNjcm9sbDogdGhpcy5vcHRpb25zLm92ZXJzY3JvbGwsXG4gICAgICBhbGxvd05lc3RlZFNjcm9sbDogdGhpcy5vcHRpb25zLmFsbG93TmVzdGVkU2Nyb2xsLFxuICAgICAgbmFpdmVEaW1lbnNpb25zOiB0aGlzLm9wdGlvbnMubmFpdmVEaW1lbnNpb25zLFxuICAgICAgcmVzcGVjdFJlZHVjZWRNb3Rpb246IHRoaXMub3B0aW9ucy5yZXNwZWN0UmVkdWNlZE1vdGlvbixcbiAgICAgIHNtb290aEtleWJvYXJkOiB0aGlzLm9wdGlvbnMuc21vb3RoS2V5Ym9hcmQsXG4gICAgICAvLyBwYWdlLWxldmVsIGNvbmNlcm5zIHN0YXkgb24gdGhlIGluc3RhbmNlIHRoZSB1c2VyIGNyZWF0ZWRcbiAgICAgIGluZmluaXRlOiBmYWxzZSxcbiAgICAgIGFuY2hvcnM6IGZhbHNlLFxuICAgICAgYXV0b1RvZ2dsZTogZmFsc2UsXG4gICAgICBzdG9wSW5lcnRpYU9uTmF2aWdhdGU6IGZhbHNlLFxuICAgICAgLy8gZHJpdmVuIGJ5IHRoaXMgaW5zdGFuY2UncyByYWY6IGFuIG93biBsb29wIHdvdWxkIG91dGxpdmUgdGhlIGVsZW1lbnRcbiAgICAgIGF1dG9SYWY6IGZhbHNlLFxuICAgIH0pXG4gICAgY2hpbGQuX2Fkb3B0ZXIgPSB0aGlzXG5cbiAgICBpZiAod2luZG93LmxlbmlzKSB3aW5kb3cubGVuaXMuaG9yaXpvbnRhbCA9IGlzUGFnZUhvcml6b250YWxcblxuICAgIHRoaXMubmVzdGVkSW5zdGFuY2VzLmFkZChjaGlsZClcblxuICAgIC8vIEZvciB0b3VjaCwgc2VlZCB0aGUgY2hpbGQncyB0cmFja2luZyB3aXRoIHRoaXMgaW5zdGFuY2UncyBsYXN0IHRvdWNoXG4gICAgLy8gcG9zaXRpb24gc28gaXRzIG5leHQgdG91Y2htb3ZlIGRlbHRhIGlzIGNvbnRpbnVvdXMgKGl0IG5ldmVyIHNhdyB0aGVcbiAgICAvLyB0b3VjaHN0YXJ0KS5cbiAgICBpZiAoZGF0YS5ldmVudC50eXBlLmluY2x1ZGVzKCd0b3VjaCcpKSB7XG4gICAgICBjaGlsZC52aXJ0dWFsU2Nyb2xsLnRvdWNoU3RhcnQueCA9IHRoaXMudmlydHVhbFNjcm9sbC50b3VjaFN0YXJ0LnhcbiAgICAgIGNoaWxkLnZpcnR1YWxTY3JvbGwudG91Y2hTdGFydC55ID0gdGhpcy52aXJ0dWFsU2Nyb2xsLnRvdWNoU3RhcnQueVxuICAgICAgY2hpbGQudmlydHVhbFNjcm9sbC5sYXN0RGVsdGEueCA9IHRoaXMudmlydHVhbFNjcm9sbC5sYXN0RGVsdGEueFxuICAgICAgY2hpbGQudmlydHVhbFNjcm9sbC5sYXN0RGVsdGEueSA9IHRoaXMudmlydHVhbFNjcm9sbC5sYXN0RGVsdGEueVxuICAgIH1cblxuICAgIGNoaWxkLm9uVmlydHVhbFNjcm9sbChkYXRhKVxuICB9XG5cbiAgcHJpdmF0ZSBoYXNOZXN0ZWRTY3JvbGwoXG4gICAgbm9kZTogSFRNTEVsZW1lbnQsXG4gICAgeyBkZWx0YVgsIGRlbHRhWSB9OiB7IGRlbHRhWDogbnVtYmVyOyBkZWx0YVk6IG51bWJlciB9XG4gICkge1xuICAgIGNvbnN0IHRpbWUgPSBEYXRlLm5vdygpXG5cbiAgICAvLyBAdHMtZXhwZWN0LWVycm9yIC0gX2xlbmlzIGlzIGEgY3VzdG9tIGNhY2hlIHByb3BlcnR5XG4gICAgaWYgKCFub2RlLl9sZW5pcykgbm9kZS5fbGVuaXMgPSB7fVxuICAgIC8vIEB0cy1leHBlY3QtZXJyb3JcbiAgICBjb25zdCBjYWNoZSA9IG5vZGUuX2xlbmlzXG5cbiAgICBsZXQgaGFzT3ZlcmZsb3dYOiBib29sZWFuIHwgdW5kZWZpbmVkXG4gICAgbGV0IGhhc092ZXJmbG93WTogYm9vbGVhbiB8IHVuZGVmaW5lZFxuICAgIGxldCBpc1Njcm9sbGFibGVYOiBib29sZWFuIHwgdW5kZWZpbmVkXG4gICAgbGV0IGlzU2Nyb2xsYWJsZVk6IGJvb2xlYW4gfCB1bmRlZmluZWRcbiAgICBsZXQgaGFzT3ZlcnNjcm9sbEJlaGF2aW9yWDogYm9vbGVhbiB8IHVuZGVmaW5lZFxuICAgIGxldCBoYXNPdmVyc2Nyb2xsQmVoYXZpb3JZOiBib29sZWFuIHwgdW5kZWZpbmVkXG4gICAgbGV0IHNjcm9sbFdpZHRoOiBudW1iZXJcbiAgICBsZXQgc2Nyb2xsSGVpZ2h0OiBudW1iZXJcbiAgICBsZXQgY2xpZW50V2lkdGg6IG51bWJlclxuICAgIGxldCBjbGllbnRIZWlnaHQ6IG51bWJlclxuXG4gICAgaWYgKHRpbWUgLSAoY2FjaGUudGltZSA/PyAwKSA+IDIwMDApIHtcbiAgICAgIGNhY2hlLnRpbWUgPSBEYXRlLm5vdygpXG5cbiAgICAgIGNvbnN0IGNvbXB1dGVkU3R5bGUgPSB3aW5kb3cuZ2V0Q29tcHV0ZWRTdHlsZShub2RlKVxuICAgICAgY2FjaGUuY29tcHV0ZWRTdHlsZSA9IGNvbXB1dGVkU3R5bGVcblxuICAgICAgaGFzT3ZlcmZsb3dYID0gWydhdXRvJywgJ292ZXJsYXknLCAnc2Nyb2xsJ10uaW5jbHVkZXMoXG4gICAgICAgIGNvbXB1dGVkU3R5bGUub3ZlcmZsb3dYXG4gICAgICApXG4gICAgICBoYXNPdmVyZmxvd1kgPSBbJ2F1dG8nLCAnb3ZlcmxheScsICdzY3JvbGwnXS5pbmNsdWRlcyhcbiAgICAgICAgY29tcHV0ZWRTdHlsZS5vdmVyZmxvd1lcbiAgICAgIClcblxuICAgICAgaGFzT3ZlcnNjcm9sbEJlaGF2aW9yWCA9IFsnYXV0byddLmluY2x1ZGVzKFxuICAgICAgICBjb21wdXRlZFN0eWxlLm92ZXJzY3JvbGxCZWhhdmlvclhcbiAgICAgIClcbiAgICAgIGhhc092ZXJzY3JvbGxCZWhhdmlvclkgPSBbJ2F1dG8nXS5pbmNsdWRlcyhcbiAgICAgICAgY29tcHV0ZWRTdHlsZS5vdmVyc2Nyb2xsQmVoYXZpb3JZXG4gICAgICApXG5cbiAgICAgIGNhY2hlLmhhc092ZXJmbG93WCA9IGhhc092ZXJmbG93WFxuICAgICAgY2FjaGUuaGFzT3ZlcmZsb3dZID0gaGFzT3ZlcmZsb3dZXG5cbiAgICAgIGlmICghKGhhc092ZXJmbG93WCB8fCBoYXNPdmVyZmxvd1kpKSByZXR1cm4gZmFsc2UgLy8gaWYgbm8gb3ZlcmZsb3csIGl0J3Mgbm90IHNjcm9sbGFibGUgbm8gbWF0dGVyIHdoYXQsIGVhcmx5IHJldHVybiBzYXZlcyBzb21lIGNvbXB1dGF0aW9uc1xuXG4gICAgICBzY3JvbGxXaWR0aCA9IG5vZGUuc2Nyb2xsV2lkdGhcbiAgICAgIHNjcm9sbEhlaWdodCA9IG5vZGUuc2Nyb2xsSGVpZ2h0XG5cbiAgICAgIGNsaWVudFdpZHRoID0gbm9kZS5jbGllbnRXaWR0aFxuICAgICAgY2xpZW50SGVpZ2h0ID0gbm9kZS5jbGllbnRIZWlnaHRcblxuICAgICAgaXNTY3JvbGxhYmxlWCA9IHNjcm9sbFdpZHRoID4gY2xpZW50V2lkdGhcbiAgICAgIGlzU2Nyb2xsYWJsZVkgPSBzY3JvbGxIZWlnaHQgPiBjbGllbnRIZWlnaHRcblxuICAgICAgY2FjaGUuaXNTY3JvbGxhYmxlWCA9IGlzU2Nyb2xsYWJsZVhcbiAgICAgIGNhY2hlLmlzU2Nyb2xsYWJsZVkgPSBpc1Njcm9sbGFibGVZXG4gICAgICBjYWNoZS5zY3JvbGxXaWR0aCA9IHNjcm9sbFdpZHRoXG4gICAgICBjYWNoZS5zY3JvbGxIZWlnaHQgPSBzY3JvbGxIZWlnaHRcbiAgICAgIGNhY2hlLmNsaWVudFdpZHRoID0gY2xpZW50V2lkdGhcbiAgICAgIGNhY2hlLmNsaWVudEhlaWdodCA9IGNsaWVudEhlaWdodFxuICAgICAgY2FjaGUuaGFzT3ZlcnNjcm9sbEJlaGF2aW9yWCA9IGhhc092ZXJzY3JvbGxCZWhhdmlvclhcbiAgICAgIGNhY2hlLmhhc092ZXJzY3JvbGxCZWhhdmlvclkgPSBoYXNPdmVyc2Nyb2xsQmVoYXZpb3JZXG4gICAgfSBlbHNlIHtcbiAgICAgIGlzU2Nyb2xsYWJsZVggPSBjYWNoZS5pc1Njcm9sbGFibGVYXG4gICAgICBpc1Njcm9sbGFibGVZID0gY2FjaGUuaXNTY3JvbGxhYmxlWVxuICAgICAgaGFzT3ZlcmZsb3dYID0gY2FjaGUuaGFzT3ZlcmZsb3dYXG4gICAgICBoYXNPdmVyZmxvd1kgPSBjYWNoZS5oYXNPdmVyZmxvd1lcbiAgICAgIHNjcm9sbFdpZHRoID0gY2FjaGUuc2Nyb2xsV2lkdGhcbiAgICAgIHNjcm9sbEhlaWdodCA9IGNhY2hlLnNjcm9sbEhlaWdodFxuICAgICAgY2xpZW50V2lkdGggPSBjYWNoZS5jbGllbnRXaWR0aFxuICAgICAgY2xpZW50SGVpZ2h0ID0gY2FjaGUuY2xpZW50SGVpZ2h0XG4gICAgICBoYXNPdmVyc2Nyb2xsQmVoYXZpb3JYID0gY2FjaGUuaGFzT3ZlcnNjcm9sbEJlaGF2aW9yWFxuICAgICAgaGFzT3ZlcnNjcm9sbEJlaGF2aW9yWSA9IGNhY2hlLmhhc092ZXJzY3JvbGxCZWhhdmlvcllcbiAgICB9XG5cbiAgICBpZiAoISgoaGFzT3ZlcmZsb3dYICYmIGlzU2Nyb2xsYWJsZVgpIHx8IChoYXNPdmVyZmxvd1kgJiYgaXNTY3JvbGxhYmxlWSkpKSB7XG4gICAgICByZXR1cm4gZmFsc2VcbiAgICB9XG5cbiAgICBjb25zdCBvcmllbnRhdGlvbiA9XG4gICAgICBNYXRoLmFicyhkZWx0YVgpID49IE1hdGguYWJzKGRlbHRhWSkgPyAnaG9yaXpvbnRhbCcgOiAndmVydGljYWwnXG5cbiAgICBsZXQgc2Nyb2xsOiBudW1iZXIgfCB1bmRlZmluZWRcbiAgICBsZXQgbWF4U2Nyb2xsOiBudW1iZXIgfCB1bmRlZmluZWRcbiAgICBsZXQgZGVsdGE6IG51bWJlciB8IHVuZGVmaW5lZFxuICAgIGxldCBoYXNPdmVyZmxvdzogYm9vbGVhbiB8IHVuZGVmaW5lZFxuICAgIGxldCBpc1Njcm9sbGFibGU6IGJvb2xlYW4gfCB1bmRlZmluZWRcbiAgICBsZXQgaGFzT3ZlcnNjcm9sbEJlaGF2aW9yOiBib29sZWFuIHwgdW5kZWZpbmVkXG5cbiAgICBpZiAob3JpZW50YXRpb24gPT09ICdob3Jpem9udGFsJykge1xuICAgICAgc2Nyb2xsID0gTWF0aC5yb3VuZChub2RlLnNjcm9sbExlZnQpXG4gICAgICBtYXhTY3JvbGwgPSBzY3JvbGxXaWR0aCAtIGNsaWVudFdpZHRoXG4gICAgICBkZWx0YSA9IGRlbHRhWFxuXG4gICAgICBoYXNPdmVyZmxvdyA9IGhhc092ZXJmbG93WFxuICAgICAgaXNTY3JvbGxhYmxlID0gaXNTY3JvbGxhYmxlWFxuICAgICAgaGFzT3ZlcnNjcm9sbEJlaGF2aW9yID0gaGFzT3ZlcnNjcm9sbEJlaGF2aW9yWFxuICAgIH0gZWxzZSBpZiAob3JpZW50YXRpb24gPT09ICd2ZXJ0aWNhbCcpIHtcbiAgICAgIHNjcm9sbCA9IE1hdGgucm91bmQobm9kZS5zY3JvbGxUb3ApXG4gICAgICBtYXhTY3JvbGwgPSBzY3JvbGxIZWlnaHQgLSBjbGllbnRIZWlnaHRcbiAgICAgIGRlbHRhID0gZGVsdGFZXG5cbiAgICAgIGhhc092ZXJmbG93ID0gaGFzT3ZlcmZsb3dZXG4gICAgICBpc1Njcm9sbGFibGUgPSBpc1Njcm9sbGFibGVZXG4gICAgICBoYXNPdmVyc2Nyb2xsQmVoYXZpb3IgPSBoYXNPdmVyc2Nyb2xsQmVoYXZpb3JZXG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBmYWxzZVxuICAgIH1cblxuICAgIGlmICghaGFzT3ZlcnNjcm9sbEJlaGF2aW9yICYmIChzY3JvbGwgPj0gbWF4U2Nyb2xsIHx8IHNjcm9sbCA8PSAwKSkge1xuICAgICAgcmV0dXJuIHRydWVcbiAgICB9XG5cbiAgICBjb25zdCB3aWxsU2Nyb2xsID0gZGVsdGEgPiAwID8gc2Nyb2xsIDwgbWF4U2Nyb2xsIDogc2Nyb2xsID4gMFxuXG4gICAgcmV0dXJuIHdpbGxTY3JvbGwgJiYgaGFzT3ZlcmZsb3cgJiYgaXNTY3JvbGxhYmxlXG4gIH1cblxuICAvKipcbiAgICogVGhlIHJvb3QgZWxlbWVudCBvbiB3aGljaCBsZW5pcyBpcyBpbnN0YW5jZWRcbiAgICovXG4gIGdldCByb290RWxlbWVudCgpIHtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5vcHRpb25zLndyYXBwZXIgPT09IHdpbmRvd1xuICAgICAgICA/IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudFxuICAgICAgICA6IHRoaXMub3B0aW9ucy53cmFwcGVyXG4gICAgKSBhcyBIVE1MRWxlbWVudFxuICB9XG5cbiAgLyoqXG4gICAqIFRoZSBsaW1pdCB3aGljaCBpcyB0aGUgbWF4aW11bSBzY3JvbGwgdmFsdWVcbiAgICovXG4gIGdldCBsaW1pdCgpIHtcbiAgICBpZiAodGhpcy5vcHRpb25zLm5haXZlRGltZW5zaW9ucykge1xuICAgICAgaWYgKHRoaXMuaXNIb3Jpem9udGFsKSB7XG4gICAgICAgIHJldHVybiB0aGlzLnJvb3RFbGVtZW50LnNjcm9sbFdpZHRoIC0gdGhpcy5yb290RWxlbWVudC5jbGllbnRXaWR0aFxuICAgICAgfVxuICAgICAgcmV0dXJuIHRoaXMucm9vdEVsZW1lbnQuc2Nyb2xsSGVpZ2h0IC0gdGhpcy5yb290RWxlbWVudC5jbGllbnRIZWlnaHRcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuZGltZW5zaW9ucy5saW1pdFt0aGlzLmlzSG9yaXpvbnRhbCA/ICd4JyA6ICd5J11cbiAgfVxuXG4gIC8qKlxuICAgKiBXaGV0aGVyIG9yIG5vdCB0aGUgc2Nyb2xsIGlzIGhvcml6b250YWxcbiAgICovXG4gIGdldCBpc0hvcml6b250YWwoKSB7XG4gICAgcmV0dXJuIHRoaXMub3B0aW9ucy5vcmllbnRhdGlvbiA9PT0gJ2hvcml6b250YWwnXG4gIH1cblxuICAvKipcbiAgICogVGhlIGFjdHVhbCBzY3JvbGwgdmFsdWVcbiAgICovXG4gIGdldCBhY3R1YWxTY3JvbGwoKSB7XG4gICAgLy8gdmFsdWUgYnJvd3NlciB0YWtlcyBpbnRvIGFjY291bnRcbiAgICAvLyBpdCBoYXMgdG8gYmUgdGhpcyB3YXkgYmVjYXVzZSBvZiBET0NUWVBFIGRlY2xhcmF0aW9uXG4gICAgY29uc3Qgd3JhcHBlciA9IHRoaXMub3B0aW9ucy53cmFwcGVyIGFzIFdpbmRvdyB8IEhUTUxFbGVtZW50XG5cbiAgICByZXR1cm4gdGhpcy5pc0hvcml6b250YWxcbiAgICAgID8gKCh3cmFwcGVyIGFzIFdpbmRvdykuc2Nyb2xsWCA/PyAod3JhcHBlciBhcyBIVE1MRWxlbWVudCkuc2Nyb2xsTGVmdClcbiAgICAgIDogKCh3cmFwcGVyIGFzIFdpbmRvdykuc2Nyb2xsWSA/PyAod3JhcHBlciBhcyBIVE1MRWxlbWVudCkuc2Nyb2xsVG9wKVxuICB9XG5cbiAgLyoqXG4gICAqIFRoZSBjdXJyZW50IHNjcm9sbCB2YWx1ZVxuICAgKi9cbiAgZ2V0IHNjcm9sbCgpIHtcbiAgICByZXR1cm4gdGhpcy5vcHRpb25zLmluZmluaXRlXG4gICAgICA/IG1vZHVsbyh0aGlzLmFuaW1hdGVkU2Nyb2xsLCB0aGlzLmxpbWl0KVxuICAgICAgOiB0aGlzLmFuaW1hdGVkU2Nyb2xsXG4gIH1cblxuICAvKipcbiAgICogVGhlIHByb2dyZXNzIG9mIHRoZSBzY3JvbGwgcmVsYXRpdmUgdG8gdGhlIGxpbWl0XG4gICAqL1xuICBnZXQgcHJvZ3Jlc3MoKSB7XG4gICAgLy8gYXZvaWQgcHJvZ3Jlc3MgdG8gYmUgTmFOXG4gICAgcmV0dXJuIHRoaXMubGltaXQgPT09IDAgPyAxIDogdGhpcy5zY3JvbGwgLyB0aGlzLmxpbWl0XG4gIH1cblxuICAvKipcbiAgICogQ3VycmVudCBzY3JvbGwgc3RhdGVcbiAgICovXG4gIGdldCBpc1Njcm9sbGluZygpIHtcbiAgICByZXR1cm4gdGhpcy5faXNTY3JvbGxpbmdcbiAgfVxuXG4gIHByaXZhdGUgc2V0IGlzU2Nyb2xsaW5nKHZhbHVlOiBTY3JvbGxpbmcpIHtcbiAgICBpZiAodGhpcy5faXNTY3JvbGxpbmcgIT09IHZhbHVlKSB7XG4gICAgICB0aGlzLl9pc1Njcm9sbGluZyA9IHZhbHVlXG4gICAgICB0aGlzLnVwZGF0ZUNsYXNzTmFtZSgpXG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENoZWNrIGlmIGxlbmlzIGlzIHN0b3BwZWRcbiAgICovXG4gIGdldCBpc1N0b3BwZWQoKSB7XG4gICAgcmV0dXJuIHRoaXMuX2lzU3RvcHBlZFxuICB9XG5cbiAgcHJpdmF0ZSBzZXQgaXNTdG9wcGVkKHZhbHVlOiBib29sZWFuKSB7XG4gICAgaWYgKHRoaXMuX2lzU3RvcHBlZCAhPT0gdmFsdWUpIHtcbiAgICAgIHRoaXMuX2lzU3RvcHBlZCA9IHZhbHVlXG4gICAgICB0aGlzLnVwZGF0ZUNsYXNzTmFtZSgpXG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENoZWNrIGlmIGxlbmlzIGlzIGxvY2tlZFxuICAgKi9cbiAgZ2V0IGlzTG9ja2VkKCkge1xuICAgIHJldHVybiB0aGlzLl9pc0xvY2tlZCB8fCB0aGlzLl9pc01hbnVhbGx5TG9ja2VkXG4gIH1cblxuICBwcml2YXRlIHNldCBpc0xvY2tlZCh2YWx1ZTogYm9vbGVhbikge1xuICAgIGlmICh0aGlzLl9pc0xvY2tlZCAhPT0gdmFsdWUpIHtcbiAgICAgIHRoaXMuX2lzTG9ja2VkID0gdmFsdWVcbiAgICAgIHRoaXMudXBkYXRlQ2xhc3NOYW1lKClcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ2hlY2sgaWYgbGVuaXMgaXMgc21vb3RoIHNjcm9sbGluZ1xuICAgKi9cbiAgZ2V0IGlzU21vb3RoKCkge1xuICAgIHJldHVybiB0aGlzLmlzU2Nyb2xsaW5nID09PSAnc21vb3RoJ1xuICB9XG5cbiAgLyoqXG4gICAqIFdoZXRoZXIgdGhlIHVzZXIgcHJlZmVycyByZWR1Y2VkIG1vdGlvbiBhbmQgbGVuaXMgaXMgaG9ub3JpbmcgaXQgKHNlZSBgcmVzcGVjdFJlZHVjZWRNb3Rpb25gIG9wdGlvbilcbiAgICovXG4gIGdldCBwcmVmZXJzUmVkdWNlZE1vdGlvbigpIHtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5vcHRpb25zLnJlc3BlY3RSZWR1Y2VkTW90aW9uICYmIHRoaXMucmVkdWNlZE1vdGlvbk1lZGlhUXVlcnkubWF0Y2hlc1xuICAgIClcbiAgfVxuXG4gIC8qKlxuICAgKiBUaGUgY2xhc3MgbmFtZSBhcHBsaWVkIHRvIHRoZSB3cmFwcGVyIGVsZW1lbnRcbiAgICovXG4gIGdldCBjbGFzc05hbWUoKSB7XG4gICAgbGV0IGNsYXNzTmFtZSA9ICdsZW5pcydcbiAgICBpZiAodGhpcy5vcHRpb25zLmF1dG9Ub2dnbGUpIGNsYXNzTmFtZSArPSAnIGxlbmlzLWF1dG9Ub2dnbGUnXG4gICAgaWYgKHRoaXMuaXNTdG9wcGVkKSBjbGFzc05hbWUgKz0gJyBsZW5pcy1zdG9wcGVkJ1xuICAgIGlmICh0aGlzLmlzTG9ja2VkKSBjbGFzc05hbWUgKz0gJyBsZW5pcy1sb2NrZWQnXG4gICAgaWYgKHRoaXMuaXNTY3JvbGxpbmcpIGNsYXNzTmFtZSArPSAnIGxlbmlzLXNjcm9sbGluZydcbiAgICBpZiAodGhpcy5pc1Njcm9sbGluZyA9PT0gJ3Ntb290aCcpIGNsYXNzTmFtZSArPSAnIGxlbmlzLXNtb290aCdcbiAgICByZXR1cm4gY2xhc3NOYW1lXG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNsYXNzTmFtZSgpIHtcbiAgICB0aGlzLmNsZWFuVXBDbGFzc05hbWUoKVxuXG4gICAgdGhpcy5jbGFzc05hbWUuc3BsaXQoJyAnKS5mb3JFYWNoKChjbGFzc05hbWUpID0+IHtcbiAgICAgIHRoaXMucm9vdEVsZW1lbnQuY2xhc3NMaXN0LmFkZChjbGFzc05hbWUpXG4gICAgfSlcbiAgfVxuXG4gIHByaXZhdGUgY2xlYW5VcENsYXNzTmFtZSgpIHtcbiAgICBmb3IgKGNvbnN0IGNsYXNzTmFtZSBvZiBBcnJheS5mcm9tKHRoaXMucm9vdEVsZW1lbnQuY2xhc3NMaXN0KSkge1xuICAgICAgaWYgKGNsYXNzTmFtZSA9PT0gJ2xlbmlzJyB8fCBjbGFzc05hbWUuc3RhcnRzV2l0aCgnbGVuaXMtJykpIHtcbiAgICAgICAgdGhpcy5yb290RWxlbWVudC5jbGFzc0xpc3QucmVtb3ZlKGNsYXNzTmFtZSlcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICIvLyBIb3cgZWFjaCBtb2RlbCBsaWtlcyB0byBiZSBzZWVuLiBib3g6IGhhbGYgc2l6ZXMgdXNlZCB0byBmaXQgaXQgaW50byBpdHMgcGxhY2Ugb24gdGhlIHBhZ2U7IHR1cm4gaW4gcmFkaWFuczsgdXA6IHRoZSB3YXkgdXA7IHJhZDogaGFsZiBzaXplIHdpdGggZXZlcnl0aGluZyB0aGF0IGZsb2F0cyBhYm92ZSBpdDsgbGl0OiBhIHBob3RvIHRoYXQgaGFzIGl0cyBvd24gc2hhZG93c1xuZXhwb3J0IGNvbnN0IExPT0sgPSB7XG4gIGZpZWxkOiAgIHsgcng6IC0xLjAyLCByejogLjQyLCBib3g6IFsuNzA4NCwgMSwgLjA1NTFdLCB1cDogWzAsIDAsIDFdLCBzcGluOiAncnonLCByYWQ6IDEuMyB9LFxuICB3YWxsZXRzOiB7IHJ4OiAtLjA4LCByeTogLjM2LCBib3g6IFsuNzExMSwgMSwgLjMwMTldLCB1cDogWzAsIDAsIDFdLCBzcGluOiAncnknLCByYWQ6IDEuMyB9LFxuICBmYWNhZGU6ICB7IHJ4OiAuMDYsIHJ5OiAuMjQsIGJveDogWzEsIC42MiwgLjRdLCB1cDogWzAsIDEsIDBdLCBzcGluOiAncnknLCByYWQ6IDEuMzUsIGxpdDogdHJ1ZSB9LFxuICByaWNlOiAgICB7IHJ4OiAuNjIsIHJ5OiAuMywgYm94OiBbMSwgLjMsIC44NF0sIHVwOiBbMCwgMSwgMF0sIHNwaW46ICdyeScsIHJhZDogMS4yNSB9LFxuICBzZWE6ICAgICB7IHJ4OiAtMS4wMiwgcno6IC4yLCBib3g6IFsxLCAuNjY1OSwgLjE5Nl0sIHVwOiBbMCwgMCwgMV0sIHNwaW46ICdyeicsIHJhZDogMS4zLCBkYXJrOiB0cnVlIH0sXG4gIHJvb206ICAgIHsgcng6IC41Niwgcnk6IC0uNzIsIGJveDogWy42NjUsIC40MDk5LCAxXSwgdXA6IFswLCAxLCAwXSwgc3BpbjogJ3J5JywgcmFkOiAxLjM1IH0sXG59O1xuTE9PS1snZmFjYWRlOnJhdyddID0gTE9PSy5mYWNhZGU7XG4iLCAiLy8gRHJhd3MgdGhlIHNvbGlkIG1vZGVsczogb25lIHN1biB3aXRoIHNvZnQgc2hhZG93cywgbGlnaHQgZnJvbSB0aGUgc2t5LCBzaGluZSwgYW5kIGEgZmV3IHNwZWNpYWwgc3VyZmFjZXMgKGNyb3BzLCBzZWEgZmxvb3IsIHBob3RvIHJlbGllZiwgZ2xhc3MsIGxpZ2h0IGJlYW1zKS5cbmltcG9ydCB7IHByb2dyYW0gfSBmcm9tICcuL2NvcmUuanMnO1xuaW1wb3J0IHsgTE9PSyB9IGZyb20gJy4vbG9vay5qcyc7XG5cbmNvbnN0IFZTID0gLyogZ2xzbCAqL2BcbiAgbGF5b3V0KGxvY2F0aW9uPTApIGluIHZlYzMgYVBvczsgbGF5b3V0KGxvY2F0aW9uPTEpIGluIHZlYzMgYU5ybTsgbGF5b3V0KGxvY2F0aW9uPTIpIGluIHZlYzQgYUNvbDsgbGF5b3V0KGxvY2F0aW9uPTMpIGluIHZlYzMgYVBpdjsgbGF5b3V0KGxvY2F0aW9uPTQpIGluIHZlYzQgYVBhcjtcbiAgdW5pZm9ybSBtYXQ0IHVNLCB1TGVucywgdVN1biwgdU5vZGVbMTBdOyB1bmlmb3JtIGZsb2F0IHVTaG93LCB1VGltZSwgdVllYXIsIHVSYXcsIHVEaXN0OyB1bmlmb3JtIHZlYzMgdVVwLCB1Q2FtOyB1bmlmb3JtIHZlYzQgdUdsYXNzLCB1U3dlZXA7IHVuaWZvcm0gaGlnaHAgc2FtcGxlcjJEIHVEYXRhO1xuICBvdXQgdmVjMyB2Vywgdk4sIHZQOyBvdXQgdmVjNCB2QywgdlM7IG91dCB2ZWMyIHZROyBvdXQgZmxvYXQgdkUsIHZHOyBmbGF0IG91dCBpbnQgdk07XG4gIGZsb2F0IGdyZWVuKGludCBpKXsgaW50IHkgPSBpbnQoZmxvb3IodVllYXIpKTsgZmxvYXQgZiA9IHNtb290aHN0ZXAoLjAsIDEuLCBjbGFtcCgoZnJhY3QodVllYXIpIC0gLjQ1KSAvIC41NSwgMC4sIDEuKSk7IHJldHVybiBtaXgodGV4ZWxGZXRjaCh1RGF0YSwgaXZlYzIoeSAlIDgsIGkpLCAwKS5yLCB0ZXhlbEZldGNoKHVEYXRhLCBpdmVjMigoeSArIDEpICUgOCwgaSksIDApLnIsIGYpOyB9XG4gIHZvaWQgbWFpbigpe1xuICAgIGludCBpZCA9IGludChhUGFyLncgKyAuNSksIG5vZGUgPSBpZCA+PiA0OyB2TSA9IGlkICYgMTU7IHZlYzMgcCA9IGFQb3MsIG4gPSBhTnJtOyB2RSA9IGFQYXIuejsgdkcgPSAwLjsgdlEgPSB2ZWMyKDAuKTsgdkMgPSBhQ29sO1xuICAgIGlmICh2TSA9PSA4KSB7XG4gICAgICBmbG9hdCBsYXRlID0gY2xhbXAodVNob3cgKiAxLjUgLSAuNSAqIGFQYXIueCwgMC4sIDEuKSwgciA9IGNsYW1wKHVSYXcgKyB1U3dlZXAudyAqIHNtb290aHN0ZXAoLS4wMTIsIC4wMTIsIGFQb3MueCAtIHVTd2VlcC54KSwgMC4sIDEuKTsgbGF0ZSA9IGxhdGUgKiBsYXRlICogKDMuIC0gMi4gKiBsYXRlKTtcbiAgICAgIHAgPSBtaXgoYVBvcywgYVBpdiwgcik7IG4gPSBub3JtYWxpemUobWl4KGFOcm0sIGFDb2wucmdiICogMi4gLSAxLiwgcikpOyB2ZWMzIHJheSA9IHAgLSB1Q2FtOyBwID0gbWl4KHVDYW0gKyByYXkgKiAodURpc3QgLyAtcmF5LnopLCBwLCBsYXRlKTsgbiA9IG5vcm1hbGl6ZShtaXgodmVjMygwLiwgMC4sIDEuKSwgbiwgbGF0ZSkpOyB2USA9IGFQYXIueHk7IHZHID0gcjsgdkMuYSA9IHNtb290aHN0ZXAoMC4sIC4yNSwgdVNob3cpOyB2RSA9IGxhdGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZsb2F0IHEgPSBjbGFtcCh1U2hvdyAqIDIuMyAtIGFQYXIueCAqIDEuMywgMC4sIDEuKSAtIDEuLCBrID0gcSA8PSAtMS4gPyAwLiA6IDEuICsgMi4xICogcSAqIHEgKiBxICsgMS4xICogcSAqIHE7XG4gICAgICBpZiAodk0gPT0gNikge1xuICAgICAgICBmbG9hdCBnID0gZ3JlZW4oaW50KHZFKSksIGhpZ2ggPSAuMDA4ICsgLjA2MiAqIHBvdyhjbGFtcCgoZyAtIC4xMikgLyAuNzQsIDAuLCAxLiksIDEuNSk7IHZHID0gZzsgdlEgPSBhUG9zLnh5IC0gYVBpdi54eTtcbiAgICAgICAgaWYgKGZyYWN0KHZFKSA+IC4yKSB7IGZsb2F0IGEgPSB1VGltZSAqIC4xNiArIGFQaXYueCAqIDQwLjsgbWF0MiBSID0gbWF0Mihjb3MoYSksIHNpbihhKSwgLXNpbihhKSwgY29zKGEpKTsgcC54eSA9IGFQaXYueHkgKyBSICogKHAueHkgLSBhUGl2Lnh5KTsgbi54eSA9IFIgKiBuLnh5OyBwLnogKz0gaGlnaDsgfSBlbHNlIHsgcC56ICo9IGhpZ2g7IGZsb2F0IGEgPSAtdVRpbWUgKiAuMTYgLSBhUGl2LnggKiA0MC47IHZRID0gbWF0Mihjb3MoYSksIHNpbihhKSwgLXNpbihhKSwgY29zKGEpKSAqIHZROyB9XG4gICAgICB9XG4gICAgICBpZiAodk0gPT0gMSAmJiB2RSA+IDAuKSBwICs9IHVVcCAqIGRvdChwIC0gYVBpdiwgdVVwKSAqIC4wNyAqIHNpbih1VGltZSAqIDEuMyArIHZFKTtcbiAgICAgIHAgPSBhUGl2ICsgKHAgLSBhUGl2KSAqIGsgKyB1VXAgKiBhUGFyLnkgKiAoMS4gLSBrKTtcbiAgICAgIGlmICh1R2xhc3MueiA+IDAuICYmIG5vZGUgPT0gMCkgeyB2ZWMyIGQgPSBwLnh5IC0gdUdsYXNzLnh5OyBmbG9hdCBsID0gbGVuZ3RoKGQpIC8gdUdsYXNzLno7IGlmIChsIDwgMS4pIHsgcC54eSA9IHVHbGFzcy54eSArIGQgKiAoMS4gKyB1R2xhc3MudyAqICgxLiAtIGwgKiBsKSk7IHAueiArPSAuMDUgKiB1R2xhc3MudyAqICgxLiAtIGwgKiBsKTsgfSB9XG4gICAgICBpZiAobm9kZSA+IDApIHsgbWF0NCBBID0gdU5vZGVbbm9kZV07IHAgPSAoQSAqIHZlYzQocCwgMS4pKS54eXo7IG4gPSBtYXQzKEEpICogbjsgfVxuICAgIH1cbiAgICB2UCA9IHA7IHZlYzQgdyA9IHVNICogdmVjNChwLCAxLik7IHZXID0gdy54eXo7IHZOID0gbm9ybWFsaXplKG1hdDModU0pICogbik7IHZTID0gdVN1biAqIHZlYzQody54eXogKyB2TiAqIC4wMDgsIDEuKTtcbiAgI2lmZGVmIFNIQURPV1xuICAgIGdsX1Bvc2l0aW9uID0gdlM7XG4gICNlbHNlXG4gICAgZ2xfUG9zaXRpb24gPSB1TGVucyAqIHZlYzQody54eSwgdy56IC0gMy43MzIwNTA4LCAxLik7XG4gICNlbmRpZlxuICB9YDtcbmNvbnN0IEZTID0gLyogZ2xzbCAqL2BcbiAgaW4gdmVjMyB2Vywgdk4sIHZQOyBpbiB2ZWM0IHZDLCB2UzsgaW4gdmVjMiB2UTsgaW4gZmxvYXQgdkUsIHZHOyBmbGF0IGluIGludCB2TTtcbiAgdW5pZm9ybSBmbG9hdCB1QWxwaGEsIHVUaW1lLCB1U2hhZGUsIHVUZXhlbCwgdUV5ZSwgdURhcmssIHVTaG93OyB1bmlmb3JtIHZlYzQgdVNjYW4sIHVTcG90OyB1bmlmb3JtIHZlYzMgdVNpemUsIHVFeWVBdDsgdW5pZm9ybSBzYW1wbGVyMkQgdVBpYzsgdW5pZm9ybSBtZWRpdW1wIHNhbXBsZXIyRFNoYWRvdyB1TWFwO1xuICB2ZWMzIGxpbih2ZWMzIGMpeyByZXR1cm4gYyAqIGM7IH0gdmVjMyBoZXgoaW50IGgpeyByZXR1cm4gbGluKHZlYzMoZmxvYXQoaCA+PiAxNiAmIDI1NSksIGZsb2F0KGggPj4gOCAmIDI1NSksIGZsb2F0KGggJiAyNTUpKSAvIDI1NS4pOyB9XG4gIHZlYzMgdmlyaWRpcyhmbG9hdCB0KXsgcmV0dXJuIHZlYzMoLjI3NzczLCAuMDA1NDEsIC4zMzQxKSArIHQgKiAodmVjMyguMTA1MDksIDEuNDA0NjEsIDEuMzg0NTkpICsgdCAqICh2ZWMzKC0uMzMwODYsIC4yMTQ4NSwgLjA5NTEpICsgdCAqICh2ZWMzKC00LjYzNDIzLCAtNS43OTkxLCAtMTkuMzMyNDQpICsgdCAqICh2ZWMzKDYuMjI4MjcsIDE0LjE3OTkzLCA1Ni42OTA1NSkgKyB0ICogKHZlYzMoNC43NzYzOCwgLTEzLjc0NTE1LCAtNjUuMzUzMDMpICsgdCAqIHZlYzMoLTUuNDM1NDYsIDQuNjQ1ODUsIDI2LjMxMjQ0KSkpKSkpOyB9XG4gIGZsb2F0IHN1bigpeyBpZiAodVNoYWRlIDwgLjUpIHJldHVybiAxLjsgdmVjMyBjID0gdlMueHl6ICogLjUgKyAuNTsgaWYgKGMueCA8IC4wMDIgfHwgYy55IDwgLjAwMiB8fCBjLnggPiAuOTk4IHx8IGMueSA+IC45OTggfHwgYy56ID4gMS4pIHJldHVybiAxLjsgZmxvYXQgcyA9IDAuOyBmb3IgKGludCB5ID0gLTE7IHkgPD0gMTsgeSsrKSBmb3IgKGludCB4ID0gLTE7IHggPD0gMTsgeCsrKSBzICs9IHRleHR1cmUodU1hcCwgdmVjMyhjLnh5ICsgKHZlYzIoeCwgeSkgKyAuNSAqIHZlYzIoeSwgLXgpKSAqIHVUZXhlbCwgYy56IC0gLjAwMTYpKTsgcmV0dXJuIHMgLyA5LjsgfVxuICB2ZWMzIGNyb3AoZmxvYXQgZyl7IHZlYzMgYSA9IGhleCgweGNmYjg3NyksIGIgPSBoZXgoMHg5YWI2NTUpLCBjID0gaGV4KDB4M2M5YTViKSwgZCA9IGhleCgweDBmNmE1Mik7IHJldHVybiBnIDwgLjM1ID8gbWl4KGEsIGIsIHNtb290aHN0ZXAoLjEsIC4zNSwgZykpIDogZyA8IC42NSA/IG1peChiLCBjLCAoZyAtIC4zNSkgLyAuMykgOiBtaXgoYywgZCwgc21vb3Roc3RlcCguNjUsIC45MiwgZykpOyB9XG4gIHZvaWQgbWFpbigpe1xuICAgIHZlYzMgTiA9IG5vcm1hbGl6ZSh2TiksIFYgPSBub3JtYWxpemUodmVjMygwLiwgMC4sIDMuNzMyMDUwOCkgLSB2VyksIEwgPSBub3JtYWxpemUodmVjMygtLjUsIC43OCwgLjYyKSksIGJhc2UgPSBsaW4odkMucmdiKSwgZ2xvdyA9IHZlYzMoMC4pOyBmbG9hdCBhID0gdkMuYSwgc3AgPSAuMDUsIGdsID0gMjQuLCBtZXRhbCA9IDAuLCB3cmFwID0gMC47XG4gICAgaWYgKHZNID09IDEwKSB7IGZsb2F0IGQgPSAxLiAtIHNtb290aHN0ZXAoLjAsIDEuLCB2RSk7IG91dENvbG91ciA9IHZlYzQodkMucmdiICogLjAsIGEgKiBkICogZCAqIHVBbHBoYSAqIHNtb290aHN0ZXAoMC4sIC42LCB1U2hvdykpOyBvdXRDb2xvdXIucmdiID0gdkMucmdiICogb3V0Q29sb3VyLmE7IHJldHVybjsgfVxuICAgIGlmICh2TSA9PSA0KSB7IGZsb2F0IGYgPSBhICogKDEuIC0gdkUpICogdUFscGhhICogc21vb3Roc3RlcCguNCwgMS4sIHVTaG93KTsgb3V0Q29sb3VyID0gdmVjNCh2Qy5yZ2IgKiBmLCBmICogbWl4KC43NSwgLjM1LCB1RGFyaykpOyByZXR1cm47IH1cbiAgICBpZiAodk0gPT0gOSkgeyBmbG9hdCBmID0gcG93KDEuIC0gYWJzKGRvdChOLCBWKSksIDIuMiksIGggPSBwb3cobWF4KGRvdChOLCBub3JtYWxpemUoTCArIFYpKSwgMC4pLCA5MC4pOyBmID0gKGEgKiAoLjM1ICsgZikgKyBoICogLjgpICogdUFscGhhOyBvdXRDb2xvdXIgPSB2ZWM0KG1peCh2Qy5yZ2IsIHZlYzMoMS4pLCBoKSAqIGYsIGYpOyByZXR1cm47IH1cbiAgICBpZiAoZG90KE4sIFYpIDwgMC4gJiYgdk0gIT0gOCkgTiA9IC1OO1xuICAgIGlmICh2TSA9PSAxKSB7IHNwID0gLjM0OyBnbCA9IDQ2LjsgfSBpZiAodk0gPT0gMikgeyBtZXRhbCA9IDEuOyBzcCA9IDEuOyBnbCA9IDcwLjsgfVxuICAgIGlmICh2TSA9PSA1IHx8IHZNID09IDYpIHtcbiAgICAgIGZsb2F0IGcgPSB2TSA9PSA1ID8gdGV4dHVyZSh1UGljLCB2ZWMyKHZQLnggLyB1U2l6ZS54LCAtdlAueSAvIHVTaXplLnkpICogLjUgKyAuNSkuciAqIC45IDogdkcsIHRvcCA9IHN0ZXAoLjUsIHZOLnkgKyB2Ti56KTtcbiAgICAgIGlmICh2TSA9PSA1KSB7IGJhc2UgPSBtaXgoaGV4KDB4ZDljZGE2KSwgaGV4KDB4OTNhODZmKSwgc21vb3Roc3RlcCguMSwgLjUsIGcpKTsgYmFzZSAqPSAuOSArIDEuMSAqIChnIC0gLjE0KSAqICgxLiAtIGcpOyB9XG4gICAgICBlbHNlIGlmIChmcmFjdCh2RSkgPCAuMikgeyBmbG9hdCByID0gbGVuZ3RoKHZRKSwgcnIgPSByIC8gdVNpemUuejsgYmFzZSA9IGNyb3AoZyk7IGZsb2F0IHQgPSBmcmFjdChyciAqIDkuKSwgcSA9IGZ3aWR0aChyciAqIDkuKTsgYmFzZSAqPSAxLiAtIC4yICogc21vb3Roc3RlcCguMTYgKyBxLCAuMDQsIGFicyh0IC0gLjUpKSAqIHNtb290aHN0ZXAoLjksIC4zLCBxKTsgZmxvYXQgdyA9IGF0YW4odlEueSwgdlEueCkgLyA2LjI4MzE4ICsgLjU7IGJhc2UgKj0gLjgyICsgLjMgKiB3OyBpZiAoZG90KG5vcm1hbGl6ZSh2TiksIG5vcm1hbGl6ZSh2VykpID4gMi4pIGJhc2UgKj0gLjU7IHNwID0gLjAyOyB9XG4gICAgICBlbHNlIHsgc3AgPSAuMzsgfVxuICAgICAgdmVjMiBkID0gdlAueHkgLSB1U2Nhbi54eTsgZmxvYXQgcyA9IGQueSAqIHVTY2FuLnosIGluXyA9IHNtb290aHN0ZXAodVNwb3QueCwgdVNwb3QueCAtIC4wMTIsIGFicyhkLngpKSAqIHVTY2FuLnc7IGZsb2F0IHQgPSAtcyAvIHVTcG90LnksIG9uID0gaW5fICogc3RlcCgwLiwgdCkgKiBzbW9vdGhzdGVwKDEuLCAuMCwgdCk7XG4gICAgICBpZiAodk0gPT0gNSB8fCBmcmFjdCh2RSkgPCAuMikgeyB2ZWMzIHYgPSBsaW4oY2xhbXAodmlyaWRpcyhjbGFtcCgoZyAtIC4xKSAvIC44LCAwLiwgMS4pKSwgMC4sIDEuKSk7IGJhc2UgPSBtaXgoYmFzZSwgdiwgb24gKiAuODIpOyBnbG93ICs9IGluXyAqIHNtb290aHN0ZXAoLjAyLCAuMCwgYWJzKHMpKSAqIHZlYzMoLjc1LCAxLiwgLjkyKSAqIC44ICsgdiAqIG9uICogLjE7IH1cbiAgICAgIGlmICh1RXllID4gMC4pIHsgZmxvYXQgciA9IGRpc3RhbmNlKHZQLnh5LCB1RXllQXQueHkpIC8gdUV5ZUF0Lno7IHZlYzMgZSA9IHIgPCAuNTIgPyBoZXgoMHgxMDFmNWMpIDogciA8IDEuMDIgPyBoZXgoMHgwZjdmODYpIDogciA8IDEuNyA/IGhleCgweGI5OGEyZSkgOiBoZXgoMHg1ZDhhM2EpOyBiYXNlID0gbWl4KGJhc2UsIGUsIHVFeWUpOyB9XG4gICAgfVxuICAgIGlmICh2TSA9PSA3KSB7IHNwID0gLjEyOyBnbCA9IDE4LjsgZmxvYXQgaCA9IHZFOyBmbG9hdCBjID0gYWJzKGZyYWN0KGggKiAxNi4pIC0gLjUpIC8gZndpZHRoKGggKiAxNi4pOyBiYXNlICo9IDEuICsgLjU1ICogKDEuIC0gc21vb3Roc3RlcCguNiwgMS42LCAuNSAvIG1heChmd2lkdGgoaCoxNi4pLCAxZS00KSAtIGMpKTsgZmxvYXQgZCA9IGRpc3RhbmNlKHZQLnh5LCB1U3BvdC54eSk7IGdsb3cgKz0gbGluKHZDLnJnYiArIC4xMikgKiAoMS4gLSBzbW9vdGhzdGVwKHVTcG90LnogKiAuMzUsIHVTcG90LnosIGQpKSAqIHZlYzMoMS4sIC45MywgLjcyKSAqIHVTcG90LncgKiAoLjM1ICsgLjY1ICogbWF4KGRvdChOLCBub3JtYWxpemUodmVjMygwLiwgLjUsIDEuKSkpLCAwLikpOyB9XG4gICAgaWYgKHZNID09IDgpIHsgdmVjMyB0ID0gbGluKHRleHR1cmUodVBpYywgdlEpLnJnYik7IGJhc2UgPSBtaXgodCAqIDEuNzUsIHZlYzMoLjc0LCAuNzcsIC43OCksIC4wOCArIC4yNiAqIHZHKTsgYmFzZSA9IG1peCh0ICogMS42LCBiYXNlLCB2RSk7IHNwID0gLjAzOyB3cmFwID0gbWl4KDEuLCAwLiwgdkUpOyB9XG4gICAgaWYgKHZNID09IDEyKSB7IGZsb2F0IHggPSB2UC54ICogMTUuLCBpZCA9IGZsb29yKHgpLCB6ID0gdlAueiAqIDIuNiArIGZyYWN0KHNpbihpZCAqIDEyLjkpICogNDM3NTguNSkgKiAzLjsgZmxvYXQgZyA9IGZyYWN0KHNpbihkb3QodmVjMihpZCwgZmxvb3IoeikpLCB2ZWMyKDEyLjk4LCA3OC4yKSkpICogNDM3NTguNSk7IGJhc2UgKj0gLjg2ICsgLjIgKiBnICsgLjAzICogc2luKHZQLnogKiAxNjAuICsgZyAqIDQwLik7IGJhc2UgKj0gMS4gLSAuMzUgKiBzbW9vdGhzdGVwKC4wNCwgLjAxLCBtaW4oZnJhY3QoeCksIDEuIC0gZnJhY3QoeCkpKSAtIC4zICogc21vb3Roc3RlcCguMDA4LCAuMDAyLCBtaW4oZnJhY3QoeiksIDEuIC0gZnJhY3QoeikpKTsgc3AgPSAuMTY7IGdsID0gMzAuOyB9XG4gICAgaWYgKHZNID09IDExKSB7IGZsb2F0IHQgPSBmcmFjdCh2RSAtIHVUaW1lICogLjIyKSwgdyA9IHNtb290aHN0ZXAoLjE2LCAwLiwgdCk7IGdsb3cgKz0gbGluKHZDLnJnYikgKiB3ICogMS4xICsgdmVjMygxLiwgLjksIC42KSAqIHNtb290aHN0ZXAoLjAzLCAwLiwgdCkgKiAuNzsgc3AgPSAuMzsgZ2wgPSA0MC47IH1cbiAgICBpZiAodk0gPT0gMykgeyBvdXRDb2xvdXIgPSB2ZWM0KHZDLnJnYiAqIGEgKiB1QWxwaGEsIGEgKiB1QWxwaGEpOyByZXR1cm47IH1cbiAgICBmbG9hdCBubCA9IG1heChkb3QoTiwgTCksIDAuKSwgc2ggPSBubCA+IDAuID8gc3VuKCkgOiAxLjsgbmwgPSBtaXgobmwsIC44Miwgd3JhcCk7IHZlYzMgc2t5ID0gbWl4KHZlYzMoLjQ1LCAuNTAsIC41MzUpLCB2ZWMzKC4xNywgLjI3LCAuMzYpLCB1RGFyayksIGxvdyA9IG1peCh2ZWMzKC4yMzUsIC4yNjUsIC4yODUpLCB2ZWMzKC4wNSwgLjEwLCAuMTcpLCB1RGFyayksIGtleSA9IG1peCh2ZWMzKC45MywgLjg4NSwgLjgwKSwgdmVjMyguNzIsIC44NiwgLjkyKSwgdURhcmspO1xuICAgIHZlYzMgYW1iID0gbWl4KGxvdywgc2t5LCBOLnkgKiAuNSArIC41KSwgYyA9IGJhc2UgKiAoYW1iICsga2V5ICogbmwgKiBzaCArIC4xNCAqIG1heChkb3QoTiwgbm9ybWFsaXplKHZlYzMoLjgsIC4wNSwgLjQ1KSkpLCAwLikpO1xuICAgIGZsb2F0IHMgPSBwb3cobWF4KGRvdChOLCBub3JtYWxpemUoTCArIFYpKSwgMC4pLCBnbCkgKiBzcCAqIHNoLCBmciA9IHBvdygxLiAtIG1heChkb3QoTiwgViksIDAuKSwgNC4pO1xuICAgIGlmIChtZXRhbCA+IC41KSB7IHZlYzMgUiA9IHJlZmxlY3QoLVYsIE4pOyBmbG9hdCBlID0gLjI4ICsgLjc1ICogc21vb3Roc3RlcCgtLjM1LCAuOSwgUi55KSArIC43ICogc21vb3Roc3RlcCguMzUsIC41LCBSLnggKiAuNiArIFIueSAqIC41KSAqIHNtb290aHN0ZXAoLjc4LCAuNiwgUi54ICogLjYgKyBSLnkgKiAuNSk7IGMgPSBiYXNlICogZSAqICguNTUgKyAuNiAqIHNoKSAqIDEuMjUgKyBzICogbWl4KHZlYzMoMS4pLCBiYXNlLCAuNCkgKiAuOTsgfSBlbHNlIGMgKz0gcyArIGZyICogc3AgKiAuOCAqIHNreTtcbiAgICBjICs9IGdsb3c7IGEgKj0gdUFscGhhOyBvdXRDb2xvdXIgPSB2ZWM0KHNxcnQoY2xhbXAoYywgMC4sIDEuKSkgKiBhLCBhKTtcbiAgfWA7XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlU29saWQoZ2wsIHsgYmFzZSwgbGl0ZSB9KSB7XG4gIGNvbnN0IG1haW4gPSBwcm9ncmFtKGdsLCBWUywgRlMpLCBkYXJrID0gcHJvZ3JhbShnbCwgYCNkZWZpbmUgU0hBRE9XXFxuJHtWU31gLCAndm9pZCBtYWluKCl7IG91dENvbG91ciA9IHZlYzQoMS4pOyB9JyksIG1vZGVscyA9IG5ldyBNYXAoKSwgd2FpdCA9IG5ldyBNYXAoKSwgSUQgPSBuZXcgRmxvYXQzMkFycmF5KDE2MCk7IGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykgZm9yIChjb25zdCBrIG9mIFswLCA1LCAxMCwgMTVdKSBJRFtpICogMTYgKyBrXSA9IDE7XG4gIGNvbnN0IHNpemUgPSBsaXRlID8gMTAyNCA6IDIwNDgsIG1hcCA9IGdsLmNyZWF0ZVRleHR1cmUoKSwgZmIgPSBnbC5jcmVhdGVGcmFtZWJ1ZmZlcigpOyBnbC5hY3RpdmVUZXh0dXJlKGdsLlRFWFRVUkUxKTsgZ2wuYmluZFRleHR1cmUoZ2wuVEVYVFVSRV8yRCwgbWFwKTsgZ2wudGV4SW1hZ2UyRChnbC5URVhUVVJFXzJELCAwLCBnbC5ERVBUSF9DT01QT05FTlQyNCwgc2l6ZSwgc2l6ZSwgMCwgZ2wuREVQVEhfQ09NUE9ORU5ULCBnbC5VTlNJR05FRF9JTlQsIG51bGwpO1xuICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBbW2dsLlRFWFRVUkVfTUlOX0ZJTFRFUiwgZ2wuTElORUFSXSwgW2dsLlRFWFRVUkVfTUFHX0ZJTFRFUiwgZ2wuTElORUFSXSwgW2dsLlRFWFRVUkVfV1JBUF9TLCBnbC5DTEFNUF9UT19FREdFXSwgW2dsLlRFWFRVUkVfV1JBUF9ULCBnbC5DTEFNUF9UT19FREdFXSwgW2dsLlRFWFRVUkVfQ09NUEFSRV9NT0RFLCBnbC5DT01QQVJFX1JFRl9UT19URVhUVVJFXSwgW2dsLlRFWFRVUkVfQ09NUEFSRV9GVU5DLCBnbC5MRVFVQUxdXSkgZ2wudGV4UGFyYW1ldGVyaShnbC5URVhUVVJFXzJELCBrLCB2KTtcbiAgZ2wuYmluZEZyYW1lYnVmZmVyKGdsLkZSQU1FQlVGRkVSLCBmYik7IGdsLmZyYW1lYnVmZmVyVGV4dHVyZTJEKGdsLkZSQU1FQlVGRkVSLCBnbC5ERVBUSF9BVFRBQ0hNRU5ULCBnbC5URVhUVVJFXzJELCBtYXAsIDApOyBnbC5kcmF3QnVmZmVycyhbZ2wuTk9ORV0pOyBnbC5yZWFkQnVmZmVyKGdsLk5PTkUpOyBnbC5iaW5kRnJhbWVidWZmZXIoZ2wuRlJBTUVCVUZGRVIsIG51bGwpOyBnbC5hY3RpdmVUZXh0dXJlKGdsLlRFWFRVUkUwKTtcbiAgY29uc3Qgbm9uZSA9IGdsLmNyZWF0ZVRleHR1cmUoKTsgZ2wuYmluZFRleHR1cmUoZ2wuVEVYVFVSRV8yRCwgbm9uZSk7IGdsLnRleEltYWdlMkQoZ2wuVEVYVFVSRV8yRCwgMCwgZ2wuUjgsIDEsIDEsIDAsIGdsLlJFRCwgZ2wuVU5TSUdORURfQllURSwgbmV3IFVpbnQ4QXJyYXkoNCkpOyBnbC50ZXhQYXJhbWV0ZXJpKGdsLlRFWFRVUkVfMkQsIGdsLlRFWFRVUkVfTUlOX0ZJTFRFUiwgZ2wuTkVBUkVTVCk7XG5cbiAgZnVuY3Rpb24gdXBsb2FkKG0pIHsgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAvLyBtOiB7IG1lc2gsIHBpYywgdGFibGUsIHVwZGF0ZSB9XG4gICAgY29uc3QgZCA9IG0ubWVzaC5kYXRhKCksIHZhbyA9IGdsLmNyZWF0ZVZlcnRleEFycmF5KCk7IGdsLmJpbmRWZXJ0ZXhBcnJheSh2YW8pOyBnbC5iaW5kQnVmZmVyKGdsLkFSUkFZX0JVRkZFUiwgZ2wuY3JlYXRlQnVmZmVyKCkpOyBnbC5idWZmZXJEYXRhKGdsLkFSUkFZX0JVRkZFUiwgZC52ZXJ0LCBnbC5TVEFUSUNfRFJBVyk7IFtbMCwgMywgZ2wuRkxPQVQsIDBdLCBbMSwgMywgZ2wuQllURSwgMTJdLCBbMiwgNCwgZ2wuVU5TSUdORURfQllURSwgMTZdLCBbMywgMywgZ2wuRkxPQVQsIDIwXSwgWzQsIDQsIGdsLkZMT0FULCAzMl1dLmZvckVhY2goKFtpLCBrLCB0LCBvXSkgPT4geyBnbC5lbmFibGVWZXJ0ZXhBdHRyaWJBcnJheShpKTsgZ2wudmVydGV4QXR0cmliUG9pbnRlcihpLCBrLCB0LCB0ICE9PSBnbC5GTE9BVCwgNDgsIG8pOyB9KTtcbiAgICBnbC5iaW5kQnVmZmVyKGdsLkVMRU1FTlRfQVJSQVlfQlVGRkVSLCBnbC5jcmVhdGVCdWZmZXIoKSk7IGdsLmJ1ZmZlckRhdGEoZ2wuRUxFTUVOVF9BUlJBWV9CVUZGRVIsIGQuaW5kZXgsIGdsLlNUQVRJQ19EUkFXKTsgZ2wuYmluZFZlcnRleEFycmF5KG51bGwpO1xuICAgIGNvbnN0IHRleCA9IChzcmMsIGYpID0+IHsgY29uc3QgdCA9IGdsLmNyZWF0ZVRleHR1cmUoKTsgZ2wuYmluZFRleHR1cmUoZ2wuVEVYVFVSRV8yRCwgdCk7IGYoc3JjKTsgcmV0dXJuIHQ7IH0sIHNvZnQgPSAobWlwKSA9PiB7IGdsLnRleFBhcmFtZXRlcmkoZ2wuVEVYVFVSRV8yRCwgZ2wuVEVYVFVSRV9NSU5fRklMVEVSLCBtaXAgPyBnbC5MSU5FQVJfTUlQTUFQX0xJTkVBUiA6IGdsLkxJTkVBUik7IGdsLnRleFBhcmFtZXRlcmkoZ2wuVEVYVFVSRV8yRCwgZ2wuVEVYVFVSRV9XUkFQX1MsIGdsLkNMQU1QX1RPX0VER0UpOyBnbC50ZXhQYXJhbWV0ZXJpKGdsLlRFWFRVUkVfMkQsIGdsLlRFWFRVUkVfV1JBUF9ULCBnbC5DTEFNUF9UT19FREdFKTsgfTsgZ2wucGl4ZWxTdG9yZWkoZ2wuVU5QQUNLX0FMSUdOTUVOVCwgMSk7XG4gICAgY29uc3QgcGljID0gIW0ucGljID8gbm9uZSA6IG0ucGljLmRhdGEgPyB0ZXgobS5waWMsIChzKSA9PiB7IGdsLnRleEltYWdlMkQoZ2wuVEVYVFVSRV8yRCwgMCwgZ2wuUjgsIHMudywgcy5oLCAwLCBnbC5SRUQsIGdsLlVOU0lHTkVEX0JZVEUsIHMuZGF0YSk7IHNvZnQoZmFsc2UpOyB9KSA6IHRleChtLnBpYywgKHMpID0+IHsgZ2wudGV4SW1hZ2UyRChnbC5URVhUVVJFXzJELCAwLCBnbC5SR0JBLCBnbC5SR0JBLCBnbC5VTlNJR05FRF9CWVRFLCBzKTsgZ2wuZ2VuZXJhdGVNaXBtYXAoZ2wuVEVYVFVSRV8yRCk7IHNvZnQodHJ1ZSk7IH0pLCB0YWJsZSA9IG0udGFibGUgPyB0ZXgobS50YWJsZSwgKHMpID0+IHsgZ2wudGV4SW1hZ2UyRChnbC5URVhUVVJFXzJELCAwLCBnbC5SMzJGLCBzLncsIHMuaCwgMCwgZ2wuUkVELCBnbC5GTE9BVCwgcy5kYXRhKTsgZ2wudGV4UGFyYW1ldGVyaShnbC5URVhUVVJFXzJELCBnbC5URVhUVVJFX01JTl9GSUxURVIsIGdsLk5FQVJFU1QpOyBnbC50ZXhQYXJhbWV0ZXJpKGdsLlRFWFRVUkVfMkQsIGdsLlRFWFRVUkVfTUFHX0ZJTFRFUiwgZ2wuTkVBUkVTVCk7IH0pIDogbm9uZTtcbiAgICByZXR1cm4geyB2YW8sIHNvbGlkOiBkLnNvbGlkLCBjbGVhcjogZC5jbGVhciwgcGljLCB0YWJsZSwgdXBkYXRlOiBtLnVwZGF0ZSwgdTogbS51IHx8IHt9LCBub2RlczogSUQuc2xpY2UoKSwgdmVydHM6IG0ubWVzaC5jb3VudCB9O1xuICB9XG4gIGNvbnN0IGxvYWQgPSAobmFtZSkgPT4geyBpZiAod2FpdC5oYXMobmFtZSkpIHJldHVybiB3YWl0LmdldChuYW1lKTsgY29uc3Qgam9iID0gaW1wb3J0KCcuL21vZGVscy5qcycpLnRoZW4oKGspID0+IGsuYnVpbGQobmFtZSwgeyBiYXNlLCBsaXRlIH0pKS50aGVuKChtKSA9PiB7IGNvbnN0IHggPSB1cGxvYWQobSk7IG1vZGVscy5zZXQobmFtZSwgeCk7IHJldHVybiB4OyB9KTsgd2FpdC5zZXQobmFtZSwgam9iKTsgam9iLmNhdGNoKCgpID0+IHdhaXQuZGVsZXRlKG5hbWUpKTsgcmV0dXJuIGpvYjsgfTtcblxuICBjb25zdCBzdW4gPSBuZXcgRmxvYXQzMkFycmF5KDE2KSwgTCA9IFstLjUsIC43OCwgLjYyXS5tYXAoKHYpID0+IHYgLyBNYXRoLmh5cG90KC41LCAuNzgsIC42MikpLCBYID0gW0xbMl0sIDAsIC1MWzBdXS5tYXAoKHYpID0+IHYgLyBNYXRoLmh5cG90KExbMF0sIExbMl0pKSwgWXkgPSBbTFsxXSAqIFhbMl0gLSBMWzJdICogWFsxXSwgTFsyXSAqIFhbMF0gLSBMWzBdICogWFsyXSwgTFswXSAqIFhbMV0gLSBMWzFdICogWFswXV07XG4gIC8vIG9uZSBtb2RlbDogTSB3aGVyZSBpdCBzdGFuZHMsIGxlbnMgdGhlIGNhbWVyYSwgc2hvdyBob3cgZmFyIGl0IGlzIHB1dCB0b2dldGhlclxuICBmdW5jdGlvbiBkcmF3KG5hbWUsIHsgbTQsIGxlbnMsIHNob3csIGFscGhhLCB0aW1lLCBzLCBhdCwgcmF3ID0gMCwgZXllID0gMCwgc2hhZG93ID0gdHJ1ZSwgdmlldyB9KSB7XG4gICAgY29uc3QgaWQgPSBuYW1lLnNwbGl0KCc6JylbMF0sIHggPSBtb2RlbHMuZ2V0KGlkKTsgaWYgKCF4IHx8IHNob3cgPD0gLjAwMSB8fCBhbHBoYSA8PSAuMDA0KSByZXR1cm47IGNvbnN0IGwgPSBMT09LW2lkXTsgc2hhZG93ID0gc2hhZG93ICYmICFsLmxpdDsgY29uc3QgUiA9IE1hdGgubWluKHMgKiBsLnJhZCwgMi41KSwgYyA9IFIgPCAyLjUgPyBhdCA6IFswLCAwLCAwXSwgdSA9IHsgLi4ueC51LCB1TTogbTQsIHVMZW5zOiBsZW5zLCB1U2hvdzogc2hvdywgdUFscGhhOiBhbHBoYSwgdVRpbWU6IHRpbWUsIHVVcDogbC51cCwgdVNoYWRlOiBzaGFkb3cgPyAxIDogMCwgdVRleGVsOiAxLjM1IC8gc2l6ZSwgdURhcms6IGwuZGFyayA/IDEgOiAwLCB1UmF3OiByYXcgfHwgKG5hbWUuZW5kc1dpdGgoJzpyYXcnKSA/IDEgOiAwKSwgdUV5ZTogZXllLCB1UGljOiAwLCB1TWFwOiAxLCB1RGF0YTogMiB9O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7IHN1bltpICogNF0gPSBYW2ldIC8gUjsgc3VuW2kgKiA0ICsgMV0gPSBZeVtpXSAvIFI7IHN1bltpICogNCArIDJdID0gLUxbaV0gLyAoUiAqIDEuNik7IHN1bltpICogNCArIDNdID0gMDsgfSBzdW5bMTJdID0gLShYWzBdICogY1swXSArIFhbMV0gKiBjWzFdICsgWFsyXSAqIGNbMl0pIC8gUjsgc3VuWzEzXSA9IC0oWXlbMF0gKiBjWzBdICsgWXlbMV0gKiBjWzFdICsgWXlbMl0gKiBjWzJdKSAvIFI7IHN1blsxNF0gPSAoTFswXSAqIGNbMF0gKyBMWzFdICogY1sxXSArIExbMl0gKiBjWzJdKSAvIChSICogMS42KTsgc3VuWzE1XSA9IDE7IHUudVN1biA9IHN1bjtcbiAgICB4LnVwZGF0ZT8uKHRpbWUsIHgubm9kZXMsIHUsIHJhdyk7IHVbJ3VOb2RlWzBdJ10gPSB4Lm5vZGVzOyBnbC5iaW5kVmVydGV4QXJyYXkoeC52YW8pOyBnbC5lbmFibGUoZ2wuREVQVEhfVEVTVCk7IGdsLmRlcHRoTWFzayh0cnVlKTsgZ2wuYWN0aXZlVGV4dHVyZShnbC5URVhUVVJFMik7IGdsLmJpbmRUZXh0dXJlKGdsLlRFWFRVUkVfMkQsIHgudGFibGUpOyBnbC5hY3RpdmVUZXh0dXJlKGdsLlRFWFRVUkUwKTsgZ2wuYmluZFRleHR1cmUoZ2wuVEVYVFVSRV8yRCwgeC5waWMpO1xuICAgIGlmIChzaGFkb3cpIHsgZ2wuYWN0aXZlVGV4dHVyZShnbC5URVhUVVJFMSk7IGdsLmJpbmRUZXh0dXJlKGdsLlRFWFRVUkVfMkQsIG51bGwpOyBnbC5hY3RpdmVUZXh0dXJlKGdsLlRFWFRVUkUwKTsgZ2wuYmluZEZyYW1lYnVmZmVyKGdsLkZSQU1FQlVGRkVSLCBmYik7IGdsLnZpZXdwb3J0KDAsIDAsIHNpemUsIHNpemUpOyBnbC5jbGVhcihnbC5ERVBUSF9CVUZGRVJfQklUKTsgZ2wuZGlzYWJsZShnbC5CTEVORCk7IGdsLmVuYWJsZShnbC5QT0xZR09OX09GRlNFVF9GSUxMKTsgZ2wucG9seWdvbk9mZnNldCgxLjYsIDMpOyBkYXJrLnVzZSh1KTsgZ2wuZHJhd0VsZW1lbnRzKGdsLlRSSUFOR0xFUywgeC5zb2xpZCwgZ2wuVU5TSUdORURfSU5ULCAwKTsgZ2wuZGlzYWJsZShnbC5QT0xZR09OX09GRlNFVF9GSUxMKTsgZ2wuZW5hYmxlKGdsLkJMRU5EKTsgZ2wuYmluZEZyYW1lYnVmZmVyKGdsLkZSQU1FQlVGRkVSLCBudWxsKTsgZ2wudmlld3BvcnQoMCwgMCwgLi4udmlldyk7IH1cbiAgICBnbC5hY3RpdmVUZXh0dXJlKGdsLlRFWFRVUkUxKTsgZ2wuYmluZFRleHR1cmUoZ2wuVEVYVFVSRV8yRCwgbWFwKTsgZ2wuYWN0aXZlVGV4dHVyZShnbC5URVhUVVJFMCk7IG1haW4udXNlKHUpO1xuICAgIGlmIChhbHBoYSA8IC45OTUpIHsgZ2wuY29sb3JNYXNrKGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlKTsgZ2wuZHJhd0VsZW1lbnRzKGdsLlRSSUFOR0xFUywgeC5zb2xpZCwgZ2wuVU5TSUdORURfSU5ULCAwKTsgZ2wuY29sb3JNYXNrKHRydWUsIHRydWUsIHRydWUsIHRydWUpOyBnbC5kZXB0aEZ1bmMoZ2wuTEVRVUFMKTsgfVxuICAgIGdsLmRyYXdFbGVtZW50cyhnbC5UUklBTkdMRVMsIHguc29saWQsIGdsLlVOU0lHTkVEX0lOVCwgMCk7IGdsLmRlcHRoRnVuYyhnbC5MRVNTKTtcbiAgICBpZiAoeC5jbGVhcikgeyBnbC5kZXB0aE1hc2soZmFsc2UpOyBnbC5kcmF3RWxlbWVudHMoZ2wuVFJJQU5HTEVTLCB4LmNsZWFyLCBnbC5VTlNJR05FRF9JTlQsIHguc29saWQgKiA0KTsgZ2wuZGVwdGhNYXNrKHRydWUpOyB9IGdsLmJpbmRWZXJ0ZXhBcnJheShudWxsKTtcbiAgfVxuICByZXR1cm4geyBsb2FkLCBkcmF3LCBoYXM6IChuKSA9PiBtb2RlbHMuaGFzKG4uc3BsaXQoJzonKVswXSksIG1vZGVscyB9O1xufVxuIiwgIi8vIEEgcGVhY29jayBmZWF0aGVyIGJ1aWx0IGJhcmIgYnkgYmFyYi4gRXZlcnkgYmFyYiBpcyBvbmUgaW5zdGFuY2VkIHJpYmJvbiB0aGF0IGxlYXZlcyB0aGUgc2hhZnQgYXQgYW4gYW5nbGUgYW5kIGN1cmxzIHRvd2FyZHMgdGhlIHRpcC5cbi8vIENvbG91ciBjb21lcyBmcm9tIHdoZXJlIGEgYmFyYiBwYXNzZXMgdGhlIGV5ZSBvZiB0aGUgZmVhdGhlciwgYW5kIHNoaWZ0cyB3aXRoIHRoZSBsaWdodCwgc28gaXQgc2hpbW1lcnMgYXMgdGhlIHBvaW50ZXIgbW92ZXMuXG5pbXBvcnQgeyBwcm9ncmFtLCBidWZmZXIgfSBmcm9tICcuL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgRVlFID0geyB5OiAuODQ1LCBheDogLjExOCwgYXk6IC4xNTggfTsgICAgICAgICAgICAgICAgIC8vIGNlbnRyZSBhbmQgaGFsZiBzaXplIG9mIHRoZSBleWUsIHNoYWZ0IHJ1bnMgZnJvbSB5ID0gMCB0byB5ID0gMVxuZXhwb3J0IGNvbnN0IFRPUCA9IC44NzU7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gd2hlcmUgdGhlIHNoYWZ0IGVuZHMsIGluc2lkZSB0aGUgZXllXG5jb25zdCBEID0gTWF0aC5QSSAvIDE4MDtcblxuZnVuY3Rpb24gcm5nKHNlZWQpIHsgcmV0dXJuICgpID0+IHsgc2VlZCB8PSAwOyBzZWVkID0gc2VlZCArIDB4NkQyQjc5RjUgfCAwOyBsZXQgdCA9IE1hdGguaW11bChzZWVkIF4gc2VlZCA+Pj4gMTUsIDEgfCBzZWVkKTsgdCA9IHQgKyBNYXRoLmltdWwodCBeIHQgPj4+IDcsIDYxIHwgdCkgXiB0OyByZXR1cm4gKCh0IF4gdCA+Pj4gMTQpID4+PiAwKSAvIDQyOTQ5NjcyOTY7IH07IH1cblxuLy8gcG9pbnQgb24gYSBiYXJiIGF0IHQsIGJlZm9yZSB3aW5kOiBjbG9zZWQgZm9ybSBvZiBhIGRpcmVjdGlvbiB0aGF0IHR1cm5zIGZyb20gYTAgdG8gYTAgKiAoMSAtIGMpXG5leHBvcnQgZnVuY3Rpb24gYmFyYkF0KGIsIHQpIHtcbiAgY29uc3QgayA9IGIuYSAqIGIuYywgYTEgPSBiLmEgLSBrICogdDtcbiAgY29uc3QgdSA9IE1hdGguYWJzKGspIDwgMWUtNCA/IE1hdGguc2luKGIuYSkgKiB0IDogKE1hdGguY29zKGExKSAtIE1hdGguY29zKGIuYSkpIC8gaztcbiAgY29uc3QgdiA9IE1hdGguYWJzKGspIDwgMWUtNCA/IE1hdGguY29zKGIuYSkgKiB0IDogKE1hdGguc2luKGIuYSkgLSBNYXRoLnNpbihhMSkpIC8gaztcbiAgcmV0dXJuIFtiLnNpZGUgKiB1ICogYi5sZW4sIGIueSArIHYgKiBiLmxlbl07XG59XG5jb25zdCByaW5nID0gKHgsIHkpID0+IHsgY29uc3QgZXkgPSAoeSAtIEVZRS55KSAvIEVZRS5heSwgZXggPSB4IC8gKEVZRS5heCAqICgxIC0gLjE2ICogZXkpKTsgcmV0dXJuIE1hdGguaHlwb3QoZXgsIGV5KTsgfTtcblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VCYXJicyhkZW5zaXR5ID0gMSkge1xuICBjb25zdCBSID0gcm5nKDUpLCBvdXQgPSBbXSwgaiA9IChhKSA9PiAoUigpIC0gLjUpICogMiAqIGEsIG1peCA9IChhLCBiLCB0KSA9PiBhICsgKGIgLSBhKSAqIHQsIHNtID0gKGEsIGIsIHgpID0+IHsgeCA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsICh4IC0gYSkgLyAoYiAtIGEpKSk7IHJldHVybiB4ICogeCAqICgzIC0gMiAqIHgpOyB9O1xuICBjb25zdCBsb29zZSA9IE1hdGgucm91bmQoMTUwICogZGVuc2l0eSksIHZhbmUgPSBNYXRoLnJvdW5kKDMzMCAqIGRlbnNpdHkpLCBmYW4gPSBNYXRoLnJvdW5kKDEyMCAqIGRlbnNpdHkpLCB3aXNwID0gTWF0aC5yb3VuZCgzNCAqIGRlbnNpdHkpO1xuICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgIGxldCBsZWFuID0gMCwgbGVmdCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsb29zZTsgaSsrKSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gbG9uZyBzZXBhcmF0ZSBiYXJicyBkb3duIHRoZSBzaGFmdCwgaW4gc21hbGwgY2x1bXBzIGFzIG9uIGEgcmVhbCBmZWF0aGVyXG4gICAgICBpZiAobGVmdC0tIDw9IDApIHsgbGVmdCA9IDIgKyBNYXRoLmZsb29yKFIoKSAqIDUpOyBsZWFuID0gaig2LjUpOyB9XG4gICAgICBjb25zdCBzID0gKGkgKyAuNSArIGooLjQ1KSkgLyBsb29zZSwgeSA9IG1peCguMDQ1LCAuNzIsIE1hdGgucG93KHMsIC45KSk7XG4gICAgICBvdXQucHVzaCh7IHNpZGUsIHksIGE6IChtaXgoNjYsIDM5LCBzKSArIGxlYW4gKyBqKDIuMikpICogRCwgYzogbWl4KC4zMCwgLjY2LCBzKSArIGooLjEpLCBsZW46IG1peCguMDcsIC4yNSwgc20oMCwgLjYsIHMpKSAqICgxIC0gLjIgKiBzbSguNzgsIDEsIHMpKSAqICgxICsgaiguMTUpKSwgdzogLjAwMjcsIGtpbmQ6IDAsIHI6IFIoKSB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNYXRoLnJvdW5kKDM4ICogZGVuc2l0eSk7IGkrKykgb3V0LnB1c2goeyBzaWRlLCB5OiBtaXgoLjAxMiwgLjA4NSwgUigpKSwgYTogKG1peCg3OCwgNDgsIFIoKSkpICogRCwgYzogLjIgKyBqKC41KSwgbGVuOiBtaXgoLjAzLCAuMDc1LCBSKCkpLCB3OiAuMDAxOSwga2luZDogMCwgcjogUigpIH0pOyAvLyBkb3duIGF0IHRoZSBiYXNlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3aXNwICogMzsgaSsrKSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gbG9uZyBsb29zZSBvbmVzIGJlaGluZCB0aGUgZXllLCBzbyBpdHMgb3V0bGluZSBtZWx0cyBpbnRvIHRoZSByZXN0XG4gICAgICBjb25zdCBzID0gKGkgKyBSKCkpIC8gKHdpc3AgKiAzKTsgb3V0LnB1c2goeyBzaWRlLCB5OiBtaXgoLjYwLCAuODAsIHMpLCBhOiAobWl4KDQ0LCAzMCwgcykgKyBqKDYpKSAqIEQsIGM6IC42MiArIGooLjE4KSwgbGVuOiBtaXgoLjI2NSwgLjIxNSwgcykgKiAoMSArIGooLjE2KSksIHc6IC4wMDI0LCBraW5kOiAwLCByOiBSKCkgfSk7XG4gICAgfVxuICAgIGNvbnN0IHJlYWNoID0gKGIsIGYpID0+IHsgbGV0IHQgPSAwOyBiLmxlbiA9IC41OyBmb3IgKHQgPSAuMDI7IHQgPCAxOyB0ICs9IC4wMDQpIHsgY29uc3QgW3gsIHldID0gYmFyYkF0KGIsIHQpOyBpZiAoeSA+IEVZRS55IC0gRVlFLmF5ICogMS4wNSAmJiByaW5nKHgsIHkpID4gZiAmJiB0ID4gLjA1KSBicmVhazsgfSBiLmxlbiAqPSB0OyBiLmMgKj0gdDsgcmV0dXJuIGI7IH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2YW5lOyBpKyspIHsgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gY2xvc2VseSBwYWNrZWQgYmFyYnMgdGhhdCBjYXJyeSB0aGUgZXllXG4gICAgICBjb25zdCBzID0gKGkgKyAuNSArIGooLjMpKSAvIHZhbmU7IG91dC5wdXNoKHJlYWNoKHsgc2lkZSwgeTogbWl4KC42NTUsIFRPUCAtIC4wMDYsIHMpLCBhOiAobWl4KDQ4LCAzMywgcykgKyBqKDEuMikpICogRCwgYzogLjU1LCB3OiAuMDAyNSwga2luZDogMSwgcjogUigpLCBsZW46IDAgfSwgMS4xMiArIFIoKSAqIFIoKSAqIC4zNCArIC4zMCAqIE1hdGgucG93KDEgLSBzLCAyKSAqIFIoKSkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGZhbjsgaSsrKSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAvLyB0aGUgZmFuIGF0IHRoZSB0b3Agb2YgdGhlIHNoYWZ0XG4gICAgICBjb25zdCBzID0gKGkgKyAuNSArIGooLjMpKSAvIGZhbjsgb3V0LnB1c2gocmVhY2goeyBzaWRlLCB5OiBUT1AgLSAuMDA4ICogKDEgLSBzKSwgYTogTWF0aC5tYXgoLjQsIG1peCgzNCwgLjUsIE1hdGgucG93KHMsIC44NikpICsgaiguNykpICogRCwgYzogLjQyLCB3OiAuMDAyNCwga2luZDogMSwgcjogUigpLCBsZW46IDAgfSwgMS4xMiArIFIoKSAqIFIoKSAqIC4zNikpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3V0LnNvcnQoKGEsIGIpID0+IGEua2luZCAtIGIua2luZCB8fCBhLnkgLSBiLnkpO1xufVxuXG5leHBvcnQgY29uc3QgY29sb3VyR0xTTCA9IC8qIGdsc2wgKi9gXG4gIHZlYzMgc3JnYih2ZWMzIGMpeyByZXR1cm4gcG93KGMsIHZlYzMoMi4yKSk7IH1cbiAgLy8geCwgeSBvbiB0aGUgZmVhdGhlcjsgdCBhbG9uZyB0aGUgYmFyYjsgZiAwLi4xIGxpZ2h0IHBoYXNlOyByZXR1cm5zIGRpc3BsYXkgY29sb3VyIChzUkdCKVxuICB2ZWMzIHBsdW1lKHZlYzIgcCwgZmxvYXQgdCwgZmxvYXQgZiwgZmxvYXQga2luZCl7XG4gICAgdmVjMiBlID0gdmVjMihwLngsIHAueSAtICR7RVlFLnkudG9GaXhlZCgzKX0pIC8gdmVjMigke0VZRS5heC50b0ZpeGVkKDMpfSwgJHtFWUUuYXkudG9GaXhlZCgzKX0pOyBlLnggLz0gMS4gLSAuMTYgKiBlLnk7XG4gICAgZmxvYXQgciA9IGxlbmd0aChlKSwgZG93biA9IGV4cCgtcG93KChhdGFuKGUueCwgLWUueSkpIC8gLjUsIDIuKSk7XG4gICAgZmxvYXQgaGVhcnQgPSByIC8gKDEuIC0gLjQyICogZG93bik7XG4gICAgdmVjMyBoZXJsID0gbWl4KG1peCh2ZWMzKC4zMCwuMzYsLjE0KSwgdmVjMyguMDQsLjQyLC4zMyksIGYpLCBtaXgodmVjMyguNjYsLjQ0LC4xNyksIHZlYzMoLjA1LC41NiwuNTIpLCBmKSwgc21vb3Roc3RlcCguMiwgMS4sIHQpKTsgaGVybCA9IG1peCh2ZWMzKC42MiwuNjAsLjUwKSwgaGVybCwgc21vb3Roc3RlcCguMDMsIC4xNywgcC55KSk7XG4gICAgdmVjMyByaW0gICA9IG1peCh2ZWMzKC40MiwuNDcsLjE2KSwgdmVjMyguMDUsLjUyLC40MiksIGYpO1xuICAgIHZlYzMgcGx1bSAgPSBtaXgodmVjMyguMzYsLjIyLC4zNCksIHZlYzMoLjIwLC4yNiwuNDIpLCBmKTtcbiAgICB2ZWMzIGdyZWVuID0gbWl4KHZlYzMoLjMwLC41OCwuMjQpLCB2ZWMzKC4wNSwuNTgsLjQ2KSwgZik7XG4gICAgdmVjMyBnb2xkICA9IG1peCh2ZWMzKC45MCwuNjYsLjI3KSwgdmVjMyguNzgsLjc0LC4zNCksIGYpO1xuICAgIHZlYzMgYnJvbnplPSBtaXgobWl4KHZlYzMoLjQ1LC4yMCwuMTIpLCB2ZWMzKC43NiwuNDMsLjE2KSwgc21vb3Roc3RlcCguNTYsIC44NiwgcikpLCBtaXgodmVjMyguMzYsLjMzLC4xNCksIHZlYzMoLjY2LC41NCwuMTkpLCBzbW9vdGhzdGVwKC41NiwgLjg2LCByKSksIGYpO1xuICAgIHZlYzMgY3lhbiAgPSBtaXgodmVjMyguMDIsLjU1LC43MCksIHZlYzMoLjA1LC43MiwuNjYpLCBmKSAqIG1peCgxLjA4LCAuODIsIHNtb290aHN0ZXAoLjQyLCAuNiwgcikpO1xuICAgIHZlYzMgYmx1ZSAgPSBtaXgodmVjMyguMDQsLjMwLC42NiksIHZlYzMoLjA1LC40MiwuNzYpLCBmKTtcbiAgICB2ZWMzIHB1cGlsID0gbWl4KHZlYzMoLjA4LC4wNiwuMzApLCB2ZWMzKC4xNywuMTAsLjQ2KSwgZik7XG4gICAgZmxvYXQgdyA9IGZ3aWR0aChyKSArIC4wMTI7XG4gICAgdmVjMyBjID0ga2luZCA+IC41ID8gcmltIDogaGVybDtcbiAgICBmbG9hdCBpbkV5ZSA9IHN0ZXAocC55LCAxLjIpICogc3RlcCgkeyhFWUUueSAtIEVZRS5heSAqIDEuMykudG9GaXhlZCgzKX0sIHAueSk7XG4gICAgYyA9IG1peChjLCBwbHVtLCAgaW5FeWUgKiAoMS4gLSBzbW9vdGhzdGVwKDEuMDc1IC0gdywgMS4wNzUgKyB3LCByKSkgKiBraW5kKTtcbiAgICBjID0gbWl4KGMsIGdyZWVuLCBpbkV5ZSAqICgxLiAtIHNtb290aHN0ZXAoMS4wMiAtIHcsIDEuMDIgKyB3LCByKSkgKiBraW5kKTtcbiAgICBjID0gbWl4KGMsIGdvbGQsICBpbkV5ZSAqICgxLiAtIHNtb290aHN0ZXAoLjkzIC0gdywgLjkzICsgdywgcikpICoga2luZCk7XG4gICAgYyA9IG1peChjLCBicm9uemUsaW5FeWUgKiAoMS4gLSBzbW9vdGhzdGVwKC44NjUgLSAuMDUsIC44NjUgKyB3LCByKSkgKiBraW5kKTtcbiAgICBjID0gbWl4KGMsIGN5YW4sICBpbkV5ZSAqICgxLiAtIHNtb290aHN0ZXAoLjU4NSAtIHcgKiAxLjYsIC41ODUgKyB3ICogMS42LCByKSkgKiBraW5kKTtcbiAgICBjID0gbWl4KGMsIGJsdWUsICBpbkV5ZSAqICgxLiAtIHNtb290aHN0ZXAoLjQwLCAuNTAsIGhlYXJ0KSkgKiBraW5kKTtcbiAgICBjID0gbWl4KGMsIHB1cGlsLCBpbkV5ZSAqICgxLiAtIHNtb290aHN0ZXAoLjM4NSAtIHcgKiAyLiwgLjM4NSArIHcgKiAyLiwgaGVhcnQpKSAqIGtpbmQpO1xuICAgIHJldHVybiBjO1xuICB9YDtcblxuZXhwb3J0IGNvbnN0IHBvc2VHTFNMID0gLyogZ2xzbCAqL2BcbiAgdW5pZm9ybSBmbG9hdCB1VGltZSwgdVdpbmQsIHVHcm93LCB1QmVuZDtcbiAgLy8gdGhlIHNoYWZ0IGFzIGEgZ2VudGxlIFMsIGFuZCBob3cgZmFyIGl0IGhhcyBzd2F5ZWQ6IHJldHVybnMgcG9zaXRpb24sIHNldHMgdGhlIGRpcmVjdGlvbiBpdCBydW5zIGluXG4gIHZlYzMgc2hhZnQoZmxvYXQgeSwgb3V0IHZlYzIgZGlyKXtcbiAgICBmbG9hdCBzd2F5ID0gdVdpbmQgKiAoc2luKHVUaW1lICogLjU1ICsgeSAqIDEuNykgKiAuMDM1ICsgc2luKHVUaW1lICogLjkzICsgeSAqIDMuMSkgKiAuMDEyKSAqIHk7XG4gICAgZmxvYXQgYSA9IHVCZW5kICogKC42MiAqIHkgKiB5IC0gLjE2ICogeSkgKyBzd2F5ICogMS42OyAgICAgICAgICAgIC8vIHR1cm4gb2YgdGhlIHNoYWZ0IGF0IHlcbiAgICBmbG9hdCB4ID0gdUJlbmQgKiAoLjIwNjcgKiB5ICogeSAqIHkgLSAuMDggKiB5ICogeSkgKyBzd2F5ICogeSAqIC41NTtcbiAgICBkaXIgPSB2ZWMyKHNpbihhKSwgY29zKGEpKTtcbiAgICByZXR1cm4gdmVjMyh4LCB5IC0gdUJlbmQgKiB1QmVuZCAqIC4wNTUgKiB5ICogeSAqIHksIDAuKTtcbiAgfWA7XG5cbmNvbnN0IFZBTkVfVlMgPSAvKiBnbHNsICovYFxuICAgICAgbGF5b3V0KGxvY2F0aW9uPTEpIGluIHZlYzQgYUE7IGxheW91dChsb2NhdGlvbj0yKSBpbiB2ZWM0IGFCOyBsYXlvdXQobG9jYXRpb249MCkgaW4gdmVjMiBwb3NpdGlvbjsgdW5pZm9ybSBtYXQ0IHVNLCB1TGVuczsgb3V0IHZlYzIgdlA7IG91dCB2ZWMzIHZUOyBvdXQgdmVjNCB2STsgb3V0IGZsb2F0IHZHO1xuICAgICAgdW5pZm9ybSBmbG9hdCB1VGhpbjtcbiAgICAgICR7cG9zZUdMU0x9XG4gICAgICB2ZWMyIGFsb25nKGZsb2F0IGEwLCBmbG9hdCBjLCBmbG9hdCB0KXsgZmxvYXQgayA9IGEwICogYzsgZmxvYXQgYTEgPSBhMCAtIGsgKiB0OyByZXR1cm4gYWJzKGspIDwgMWUtNCA/IHZlYzIoc2luKGEwKSwgY29zKGEwKSkgKiB0IDogdmVjMihjb3MoYTEpIC0gY29zKGEwKSwgc2luKGEwKSAtIHNpbihhMSkpIC8gazsgfVxuICAgICAgdmVjNCB2aWV3KHZlYzQgcCl7IHJldHVybiB1TGVucyAqIHZlYzQocC54eSwgcC56IC0gMy43MzIwNTA4LCAxLik7IH1cbiAgICAgIHZvaWQgbWFpbigpe1xuICAgICAgICBmbG9hdCB0ID0gcG9zaXRpb24ueCwgc2lkZSA9IGFCLngsIHkwID0gYUEueDtcbiAgICAgICAgZmxvYXQgYm9ybiA9IGNsYW1wKCh1R3JvdyAqIDEuNTUgLSB5MCAqIC45NSkgLyAuNTUsIDAuLCAxLik7IGJvcm4gPSBib3JuICogYm9ybiAqICgzLiAtIDIuICogYm9ybik7ICAgICAgICAgICAgLy8gYmFyYnMgb3BlbiBmcm9tIHRoZSBiYXNlIHVwd2FyZHNcbiAgICAgICAgZmxvYXQgYTAgPSBhQS55ICogbWl4KC4xMiwgMS4sIGJvcm4pLCBsZW4gPSBhQS53ICogYm9ybjtcbiAgICAgICAgZmxvYXQgZmx1dHRlciA9IHVXaW5kICogdCAqIHQgKiAoc2luKHVUaW1lICogMS4yNSArIHkwICogMjEuICsgYUIudyAqIDYuMjgpICogLjAzMCArIHNpbih1VGltZSAqIC43ICsgeTAgKiA3LiArIHNpZGUpICogLjA0NSk7XG4gICAgICAgIGEwICs9IGZsdXR0ZXIgKiBzaWRlO1xuICAgICAgICB2ZWMyIHEgPSBhbG9uZyhhMCwgYUEueiwgdCkgKiBsZW4sIGRxID0gbm9ybWFsaXplKHZlYzIoc2luKGEwICogKDEuIC0gYUEueiAqIHQpKSwgY29zKGEwICogKDEuIC0gYUEueiAqIHQpKSkpO1xuICAgICAgICBxLnggKj0gc2lkZTsgZHEueCAqPSBzaWRlO1xuICAgICAgICB2ZWMyIGRpcjsgdmVjMyBvID0gc2hhZnQoeTAsIGRpcik7IG1hdDIgRiA9IG1hdDIoZGlyLnksIC1kaXIueCwgZGlyLngsIGRpci55KTsgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIGZlYXRoZXIgcGxhbmUgdG8gYmVudCBwbGFuZVxuICAgICAgICB2ZWMyIFQgPSBGICogZHEsIE4gPSB2ZWMyKC1ULnksIFQueCk7XG4gICAgICAgIGZsb2F0IHcgPSBhQi55ICogdVRoaW4gKiAoYUIueiA+IC41ID8gbWl4KDEuMDUsIC41NSwgdCkgOiBtaXgoMS4sIC4yOCwgdCAqIHQpKSAqIHNtb290aHN0ZXAoMC4sIC4wNCwgYm9ybik7XG4gICAgICAgIHZlYzMgcCA9IG8gKyB2ZWMzKEYgKiBxICsgTiAqIHcgKiBwb3NpdGlvbi55LCAwLik7XG4gICAgICAgIHAueiA9IHNpZGUgKiAoYUIueiA+IC41ID8gLjA1IDogLjA4NSkgKiBzaW4odCAqIDEuNSkgKiAoMS4gLSAuNTUgKiBzbW9vdGhzdGVwKC43LCAuOTUsIHkwKSkgKyAoYUIudyAtIC41KSAqIC4wMyAqIHQgKyBmbHV0dGVyICogLjEyOyAgICAgICAvLyB0aGUgdHdvIHNpZGVzIGZvcm0gYSBzaGFsbG93IFZcbiAgICAgICAgdmVjMiByZXN0ID0gYWxvbmcoYUEueSwgYUEueiwgdCkgKiBhQS53OyByZXN0LnggKj0gc2lkZTsgdlAgPSB2ZWMyKHJlc3QueCwgeTAgKyByZXN0LnkpO1xuICAgICAgICB2VCA9IG5vcm1hbGl6ZSgodU0gKiB2ZWM0KFQsIHNpZGUgKiAuMTYsIDAuKSkueHl6KTsgdkkgPSB2ZWM0KHQsIHBvc2l0aW9uLnksIGFCLnosIGFCLncpOyB2RyA9IGJvcm47XG4gICAgICAgIGdsX1Bvc2l0aW9uID0gdmlldyh1TSAqIHZlYzQocCwgMS4pKTtcbiAgICAgIH1gO1xuY29uc3QgVkFORV9GUyA9IC8qIGdsc2wgKi9gXG4gICAgICBpbiB2ZWMyIHZQOyBpbiB2ZWMzIHZUOyBpbiB2ZWM0IHZJOyBpbiBmbG9hdCB2RzsgdW5pZm9ybSBmbG9hdCB1QWxwaGE7IHVuaWZvcm0gdmVjMiB1TGlnaHQ7XG4gICAgICAke2NvbG91ckdMU0x9XG4gICAgICB2b2lkIG1haW4oKXtcbiAgICAgICAgZmxvYXQgdCA9IHZJLngsIGFjcm9zcyA9IGFicyh2SS55KSwga2luZCA9IHZJLno7IHZlYzMgVCA9IG5vcm1hbGl6ZSh2VCk7XG4gICAgICAgIHZlYzMgTCA9IG5vcm1hbGl6ZSh2ZWMzKHVMaWdodCAqIDEuNSwgLjg1KSksIEggPSBub3JtYWxpemUoTCArIHZlYzMoMC4sIDAuLCAxLikpOyBmbG9hdCB0aCA9IGRvdChULCBIKSwgc2hlZW4gPSBwb3cobWF4KDAuLCAxLiAtIHRoICogdGgpLCA3Lik7XG4gICAgICAgIGZsb2F0IHBoYXNlID0gY2xhbXAoLjUgKyAuNjIgKiBkb3QoVC54eSwgdUxpZ2h0KSArICh2SS53IC0gLjUpICogLjcgKyAuMTYgKiBzaW4odlAueSAqIDkuICsgdlAueCAqIDE0LiksIDAuLCAxLik7XG4gICAgICAgIHZlYzMgYyA9IHBsdW1lKHZQLCB0LCBwaGFzZSwga2luZCk7XG4gICAgICAgIGZsb2F0IGhhaXIgPSBraW5kID4gLjUgPyAuNSArIC41ICogc2luKHQgKiAyMTAuICsgdkkueSAqIDMuNCArIHZJLncgKiA0MC4pIDogLjUgKyAuNSAqIHNpbih0ICogMTUwLiAtIGFjcm9zcyAqIDcuICsgdkkudyAqIDQwLik7ICAgLy8gYmFyYnVsZXNcbiAgICAgICAgYyAqPSAuODQgKyAuMjIgKiBoYWlyOyBjICo9IC45MyArIC4yICogc2hlZW47IGMgKz0gc2hlZW4gKiBzaGVlbiAqIC4wNzsgYyAqPSBtaXgoLjg0LCAxLjEsIHZJLncpO1xuICAgICAgICBmbG9hdCBlZGdlID0gMS4gLSBzbW9vdGhzdGVwKC40NSwgMS4sIGFjcm9zcyArIChraW5kID4gLjUgPyAwLiA6IC4zNSAqIGhhaXIpKTtcbiAgICAgICAgZmxvYXQgdGlwID0gMS4gLSBzbW9vdGhzdGVwKGtpbmQgPiAuNSA/IC44NiA6IC43OCwgMS4sIHQpICogKGtpbmQgPiAuNSA/IC44IDogLjkpO1xuICAgICAgICBmbG9hdCBhID0gZWRnZSAqIHRpcCAqIChraW5kID4gLjUgPyAuOTIgOiAuODIpICogdUFscGhhICogc21vb3Roc3RlcCgwLiwgLjIsIHZHKTtcbiAgICAgICAgaWYgKGEgPCAuMDA0KSBkaXNjYXJkO1xuICAgICAgICBvdXRDb2xvdXIgPSB2ZWM0KGMgKiBhLCBhKTtcbiAgICAgIH1gO1xuY29uc3QgU1RFTV9WUyA9IC8qIGdsc2wgKi9gbGF5b3V0KGxvY2F0aW9uPTApIGluIHZlYzIgcG9zaXRpb247IHVuaWZvcm0gbWF0NCB1TSwgdUxlbnM7IG91dCB2ZWMyIHZVOyAke3Bvc2VHTFNMfVxuICAgICAgdmVjNCB2aWV3KHZlYzQgcCl7IHJldHVybiB1TGVucyAqIHZlYzQocC54eSwgcC56IC0gMy43MzIwNTA4LCAxLik7IH1cbiAgICAgIHZvaWQgbWFpbigpeyBmbG9hdCB5ID0gKHBvc2l0aW9uLnkgKyAuNSkgKiAke1RPUC50b0ZpeGVkKDMpfTsgdlUgPSB2ZWMyKHBvc2l0aW9uLnggKiAyLiwgeSk7IHZlYzIgZDsgdmVjMyBvID0gc2hhZnQoeSwgZCk7IGZsb2F0IHcgPSBtaXgoLjAwNjIsIC4wMDExLCBwb3coeSAvICR7VE9QLnRvRml4ZWQoMyl9LCAuOCkpO1xuICAgICAgICBnbF9Qb3NpdGlvbiA9IHZpZXcodU0gKiB2ZWM0KG8gKyB2ZWMzKHZlYzIoZC55LCAtZC54KSAqIHcgKiBwb3NpdGlvbi54ICogMi4sIC4wMDQpLCAxLikpOyB9YDtcbmNvbnN0IFNURU1fRlMgPSAvKiBnbHNsICovYGluIHZlYzIgdlU7IHVuaWZvcm0gZmxvYXQgdUFscGhhLCB1R3JvdztcbiAgICAgIHZvaWQgbWFpbigpeyBmbG9hdCB4ID0gYWJzKHZVLngpLCBhID0gKDEuIC0gc21vb3Roc3RlcCguNTUsIDEuLCB4KSkgKiB1QWxwaGEgKiBzdGVwKHZVLnksIHVHcm93ICogMS4yNSAqICR7VE9QLnRvRml4ZWQoMyl9KSAqICgxLiAtIHNtb290aHN0ZXAoLjgwLCAuODcsIHZVLnkpKTsgdmVjMyBjID0gbWl4KHZlYzMoLjkzLC44OCwuNzQpLCB2ZWMzKC41NSwuNDIsLjIyKSwgc21vb3Roc3RlcCgtLjYsIDEuLCB2VS54KSk7IGMgPSBtaXgoYywgdmVjMyguNDIsLjQwLC4yMCksIHNtb290aHN0ZXAoLjM1LCAuOCwgdlUueSkpOyBvdXRDb2xvdXIgPSB2ZWM0KGMgKiBhLCBhKTsgfWA7XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlRmVhdGhlcihnbCwgeyBkZW5zaXR5ID0gMSwgc2VncyA9IDIwIH0gPSB7fSkge1xuICBjb25zdCBiYXJicyA9IG1ha2VCYXJicyhkZW5zaXR5KSwgbiA9IGJhcmJzLmxlbmd0aCwgdmFuZSA9IHByb2dyYW0oZ2wsIFZBTkVfVlMsIFZBTkVfRlMpLCBzdGVtID0gcHJvZ3JhbShnbCwgU1RFTV9WUywgU1RFTV9GUyk7XG4gIGNvbnN0IHN0cmlwID0gKGssIHcsIHkwLCB5MSkgPT4geyBjb25zdCBwID0gbmV3IEZsb2F0MzJBcnJheSgoayArIDEpICogNCksIGlkeCA9IFtdOyBmb3IgKGxldCBpID0gMDsgaSA8PSBrOyBpKyspIHsgY29uc3QgdCA9IHkwICsgKHkxIC0geTApICogaSAvIGs7IHAuc2V0KHcgPyBbLS41LCB0LCAuNSwgdF0gOiBbdCwgLTEsIHQsIDFdLCBpICogNCk7IGlmIChpIDwgaykgeyBjb25zdCBqID0gaSAqIDI7IGlkeC5wdXNoKGosIGogKyAxLCBqICsgMiwgaiArIDEsIGogKyAzLCBqICsgMik7IH0gfSByZXR1cm4gW3AsIG5ldyBVaW50MTZBcnJheShpZHgpXTsgfTtcbiAgY29uc3QgQSA9IG5ldyBGbG9hdDMyQXJyYXkobiAqIDQpLCBCID0gbmV3IEZsb2F0MzJBcnJheShuICogNCk7IGJhcmJzLmZvckVhY2goKGIsIGkpID0+IHsgQS5zZXQoW2IueSwgYi5hLCBiLmMsIGIubGVuXSwgaSAqIDQpOyBCLnNldChbYi5zaWRlLCBiLncsIGIua2luZCwgYi5yXSwgaSAqIDQpOyB9KTtcbiAgY29uc3QgdmFvID0gKHBhcnRzLCBbcCwgaWR4XSkgPT4geyBjb25zdCB2ID0gZ2wuY3JlYXRlVmVydGV4QXJyYXkoKTsgZ2wuYmluZFZlcnRleEFycmF5KHYpOyBidWZmZXIoZ2wsIHApOyBnbC5lbmFibGVWZXJ0ZXhBdHRyaWJBcnJheSgwKTsgZ2wudmVydGV4QXR0cmliUG9pbnRlcigwLCAyLCBnbC5GTE9BVCwgZmFsc2UsIDAsIDApOyBwYXJ0cy5mb3JFYWNoKChkLCBpKSA9PiB7IGJ1ZmZlcihnbCwgZCk7IGdsLmVuYWJsZVZlcnRleEF0dHJpYkFycmF5KGkgKyAxKTsgZ2wudmVydGV4QXR0cmliUG9pbnRlcihpICsgMSwgNCwgZ2wuRkxPQVQsIGZhbHNlLCAwLCAwKTsgZ2wudmVydGV4QXR0cmliRGl2aXNvcihpICsgMSwgMSk7IH0pOyBidWZmZXIoZ2wsIGlkeCwgZ2wuRUxFTUVOVF9BUlJBWV9CVUZGRVIpOyBnbC5iaW5kVmVydGV4QXJyYXkobnVsbCk7IHJldHVybiBbdiwgaWR4Lmxlbmd0aF07IH07XG4gIGNvbnN0IFt2MSwgbjFdID0gdmFvKFtBLCBCXSwgc3RyaXAoc2VncywgZmFsc2UsIDAsIDEpKSwgW3YyLCBuMl0gPSB2YW8oW10sIHN0cmlwKDkwLCB0cnVlLCAtLjUsIC41KSk7XG4gIGNvbnN0IHUgPSB7IHVUaW1lOiAwLCB1V2luZDogMSwgdUdyb3c6IDEsIHVCZW5kOiAxLCB1QWxwaGE6IDEsIHVMaWdodDogWy4yNSwgLjM1XSwgdVRoaW46IDEgfTtcbiAgcmV0dXJuIHsgdSwgYmFyYnMsIHJlYWR5OiAoKSA9PiB2YW5lLnJlYWR5KCkgJiYgc3RlbS5yZWFkeSgpLFxuICAgIGV5ZTogKGJlbmQgPSAxKSA9PiB7IGNvbnN0IHkgPSBFWUUueTsgcmV0dXJuIFtiZW5kICogKC4yMDY3ICogeSAqKiAzIC0gLjA4ICogeSAqIHkpLCB5IC0gYmVuZCAqIGJlbmQgKiAuMDU1ICogeSAqKiAzXTsgfSwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAvLyB3aGVyZSB0aGUgZXllIHNpdHMgd2hlbiB0aGVyZSBpcyBubyB3aW5kXG4gICAgZHJhdyhtLCBsZW5zKSB7IGdsLmRpc2FibGUoZ2wuREVQVEhfVEVTVCk7IGdsLmRlcHRoTWFzayhmYWxzZSk7IHZhbmUudXNlKHsgLi4udSwgdU06IG0sIHVMZW5zOiBsZW5zIH0pOyBnbC5iaW5kVmVydGV4QXJyYXkodjEpOyBnbC5kcmF3RWxlbWVudHNJbnN0YW5jZWQoZ2wuVFJJQU5HTEVTLCBuMSwgZ2wuVU5TSUdORURfU0hPUlQsIDAsIG4pOyBzdGVtLnVzZSh7IC4uLnUsIHVNOiBtLCB1TGVuczogbGVucyB9KTsgZ2wuYmluZFZlcnRleEFycmF5KHYyKTsgZ2wuZHJhd0VsZW1lbnRzKGdsLlRSSUFOR0xFUywgbjIsIGdsLlVOU0lHTkVEX1NIT1JULCAwKTsgZ2wuYmluZFZlcnRleEFycmF5KG51bGwpOyB9IH07XG59XG5cbi8vIHRoZSBzYW1lIGZlYXRoZXIgYXMgbG9vc2UgcG9pbnRzLCBhdCByZXN0OiB1c2VkIHdoZW4gaXQgYnJlYWtzIHVwIGludG8gdGhlIGZpcnN0IGRhdGEgc2V0XG5leHBvcnQgZnVuY3Rpb24gZmVhdGhlclBvaW50cyhiYXJicywgbiwgYmVuZCA9IDEpIHtcbiAgY29uc3QgcCA9IG5ldyBGbG9hdDMyQXJyYXkobiAqIDMpLCBjID0gbmV3IFVpbnQ4QXJyYXkobiAqIDMpLCBSID0gcm5nKDkpLCB3ID0gYmFyYnMubWFwKChiKSA9PiBiLmxlbiAqIChiLmtpbmQgPyAxLjUgOiAxKSk7IGxldCBzdW0gPSAwOyBjb25zdCBjdW0gPSB3Lm1hcCgoeCkgPT4gKHN1bSArPSB4KSk7XG4gIGNvbnN0IG1peDMgPSAoYSwgYiwgdCkgPT4gW2FbMF0gKyAoYlswXSAtIGFbMF0pICogdCwgYVsxXSArIChiWzFdIC0gYVsxXSkgKiB0LCBhWzJdICsgKGJbMl0gLSBhWzJdKSAqIHRdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGNvbnN0IGggPSAoaSArIFIoKSkgLyBuICogc3VtOyBsZXQgbG8gPSAwLCBoaSA9IGN1bS5sZW5ndGggLSAxOyB3aGlsZSAobG8gPCBoaSkgeyBjb25zdCBtID0gbG8gKyBoaSA+PiAxOyBpZiAoY3VtW21dIDwgaCkgbG8gPSBtICsgMTsgZWxzZSBoaSA9IG07IH1cbiAgICBjb25zdCBiID0gYmFyYnNbbG9dLCB0ID0gTWF0aC5wb3coUigpLCAuOSksIFt4LCB5XSA9IGJhcmJBdChiLCB0KSwgeTAgPSBiLnksIGEgPSBiZW5kICogKC42MiAqIHkwICogeTAgLSAuMTYgKiB5MCksIHN4ID0gYmVuZCAqICguMjA2NyAqIHkwICoqIDMgLSAuMDggKiB5MCAqIHkwKSwgc3kgPSB5MCAtIGJlbmQgKiBiZW5kICogLjA1NSAqIHkwICoqIDMsIGR4ID0geCwgZHkgPSB5IC0geTA7XG4gICAgcC5zZXQoW3N4ICsgTWF0aC5jb3MoYSkgKiBkeCArIE1hdGguc2luKGEpICogZHksIHN5IC0gTWF0aC5zaW4oYSkgKiBkeCArIE1hdGguY29zKGEpICogZHksIGIuc2lkZSAqIChiLmtpbmQgPyAuMDUgOiAuMDg1KSAqIE1hdGguc2luKHQgKiAxLjUpICsgKGIuciAtIC41KSAqIC4wMyAqIHRdLCBpICogMyk7XG4gICAgY29uc3QgciA9IHJpbmcoeCwgeSksIGV5ID0gKHkgLSBFWUUueSkgLyBFWUUuYXksIGFuZyA9IE1hdGguYXRhbjIoeCAvIEVZRS5heCwgLWV5KSwgaGVhcnQgPSByIC8gKDEgLSAuNDIgKiBNYXRoLmV4cCgtKChhbmcgLyAuNSkgKiogMikpKTtcbiAgICBsZXQgayA9IGIua2luZCAmJiB5ID4gRVlFLnkgLSBFWUUuYXkgKiAxLjMgPyAoaGVhcnQgPCAuMzkgPyBbMzAsIDIyLCAxMDBdIDogaGVhcnQgPCAuNDcgPyBbMTQsIDkyLCAxNzhdIDogciA8IC41ODUgPyBbMTIsIDE3MiwgMTgyXSA6IHIgPCAuODUgPyBbMTY0LCAxMDQsIDM4XSA6IHIgPCAuOTMgPyBbMjI4LCAxOTIsIDg4XSA6IHIgPCAxLjAyID8gWzQ4LCAxNDgsIDg2XSA6IHIgPCAxLjA3NSA/IFs3NCwgNjAsIDk2XSA6IFs5MCwgMTU4LCA3Nl0pIDogbWl4MyhbNjAsIDEyMiwgNjZdLCBbMTIwLCAxMzQsIDYwXSwgdCk7XG4gICAgayA9IGsubWFwKCh2KSA9PiBNYXRoLm1pbigyNTUsIHYgKiAoLjgyICsgUigpICogLjM2KSkpOyBjLnNldChrLCBpICogMyk7XG4gIH1cbiAgcmV0dXJuIHsgcCwgYyB9O1xufVxuIiwgIi8vIFRoZSBzdGFnZTogb25lIGNhbnZhcywgb25lIGNhbWVyYSwgdGhlIGZlYXRoZXIgYW5kIHRoZSBzb2xpZCBtb2RlbHMuIEl0IG9ubHkgZHJhd3Mgd2hhdCBpdCBpcyB0b2xkOyBkaXJlY3Rvci5qcyBkZWNpZGVzIHdoYXQgdGhhdCBpcy5cbmltcG9ydCB7IG1hdCwgY29tcG9zZSwgc3ByZWFkLCBsZW5zIH0gZnJvbSAnLi9jb3JlLmpzJztcbmltcG9ydCB7IG1ha2VTb2xpZCB9IGZyb20gJy4vc29saWQuanMnO1xuaW1wb3J0IHsgbWFrZUZlYXRoZXIgfSBmcm9tICcuL2ZlYXRoZXIuanMnO1xuaW1wb3J0IHsgTE9PSyB9IGZyb20gJy4vbG9vay5qcyc7XG5leHBvcnQgeyBMT09LIH07XG5leHBvcnQgY29uc3QgYm94ID0gKG5hbWUpID0+IExPT0tbbmFtZV0uYm94O1xuY29uc3QgVE1QID0gbWF0KCksIHNzID0gKHgsIGEsIGIpID0+IHsgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh4IC0gYSkgLyAoYiAtIGEpKSk7IHJldHVybiB0ICogdCAqICgzIC0gMiAqIHQpOyB9O1xuXG4vLyBzY2FsZSB0aGF0IG1ha2VzIGEgdHVybmVkIGRhdGEgc2V0IGZpbGwgYSB3IHggaCBmcmFtZSAoaGFsZiBzaXplcywgaW4gdW5pdHMgd2hlcmUgdGhlIHNjcmVlbiBpcyAyIGhpZ2gpXG5leHBvcnQgZnVuY3Rpb24gZml0KG5hbWUsIHR1cm4sIGh3LCBoaCwgaG93ID0gJ2NvbnRhaW4nKSB7IGNvbXBvc2UoVE1QLCB0dXJuKTsgY29uc3QgW2V4LCBleV0gPSBzcHJlYWQoVE1QLCAuLi5ib3gobmFtZSkpOyByZXR1cm4gaG93ID09PSAnY292ZXInID8gTWF0aC5tYXgoaHcgLyBleCwgaGggLyBleSkgOiBob3cgPT09ICd3aWR0aCcgPyBodyAvIGV4IDogaG93ID09PSAnaGVpZ2h0JyA/IGhoIC8gZXkgOiBNYXRoLm1pbihodyAvIGV4LCBoaCAvIGV5KTsgfVxuXG5leHBvcnQgZnVuY3Rpb24gbWFrZVN0YWdlKGNhbnZhcywgeyBiYXNlLCBsaXRlID0gZmFsc2UsIGRwciA9IDEuNzUsIGZlYXRoZXI6IGZvID0ge30gfSA9IHt9KSB7XG4gIGNvbnN0IGdsID0gY2FudmFzLmdldENvbnRleHQoJ3dlYmdsMicsIHsgYWxwaGE6IHRydWUsIGFudGlhbGlhczogdHJ1ZSwgcHJlbXVsdGlwbGllZEFscGhhOiB0cnVlLCBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJywgZmFpbElmTWFqb3JQZXJmb3JtYW5jZUNhdmVhdDogZmFsc2UgfSk7IGlmICghZ2wpIHJldHVybiBudWxsO1xuICBjb25zdCBjbG91ZCA9IG1ha2VTb2xpZChnbCwgeyBiYXNlLCBsaXRlIH0pLCBmZWF0aGVyID0gbWFrZUZlYXRoZXIoZ2wsIHsgZGVuc2l0eTogbGl0ZSA/IC42MiA6IDEsIHNlZ3M6IGxpdGUgPyAxNCA6IDIyLCAuLi5mbyB9KTtcbiAgZ2wuZW5hYmxlKGdsLkJMRU5EKTsgZ2wuYmxlbmRGdW5jKGdsLk9ORSwgZ2wuT05FX01JTlVTX1NSQ19BTFBIQSk7IGdsLmNsZWFyQ29sb3IoMCwgMCwgMCwgMCk7IGdsLmRpc2FibGUoZ2wuQ1VMTF9GQUNFKTtcbiAgY29uc3QgQSA9IG1hdCgpLCBGID0gbWF0KCksIExDID0gbWF0KCksIExGID0gbWF0KCk7IGxldCBXID0gMCwgSCA9IDAsIHJhdGlvID0gMSwgc2hhcmUgPSAxLCBjbGVhbiA9IHRydWUsIGxvc3QgPSBmYWxzZTtcbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4geyBlLnByZXZlbnREZWZhdWx0KCk7IGxvc3QgPSB0cnVlOyBjYW52YXMuZGlzcGF0Y2hFdmVudChuZXcgRXZlbnQoJ3N0YWdlLWxvc3QnKSk7IH0pO1xuICBjb25zdCByZXNpemUgPSAodywgaCwgZCA9IE1hdGgubWluKGRldmljZVBpeGVsUmF0aW8gfHwgMSwgZHByKSkgPT4geyBpZiAodyA9PT0gVyAmJiBoID09PSBIICYmIGQgPT09IHJhdGlvKSByZXR1cm47IFcgPSB3OyBIID0gaDsgcmF0aW8gPSBkOyBjYW52YXMuc3R5bGUuaGVpZ2h0ID0gaCArICdweCc7IGNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodyAqIGQpOyBjYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChoICogZCk7IGdsLnZpZXdwb3J0KDAsIDAsIGNhbnZhcy53aWR0aCwgY2FudmFzLmhlaWdodCk7IH07XG5cbiAgLy8gYzogeyBhLCBiLCBwYSwgcGIsIG1peCwgc2hvdywgYWxwaGEsIG94LCBveSwgZm9nLCBmb2dDb2wsIHRvdWNoIH0sIGY6IHsgcG9zZSwgYWxwaGEsIG94LCBveSB9XG4gIGZ1bmN0aW9uIGRyYXcoYywgZiwgdGltZSkge1xuICAgIGlmIChsb3N0KSByZXR1cm47IGNvbnN0IGRjID0gYyAmJiBjLmFscGhhID4gLjAwNCAmJiBjLnNob3cgPiAuMDAyICYmIChjbG91ZC5oYXMoYy5hKSB8fCBjbG91ZC5oYXMoYy5iKSksIGRmID0gZiAmJiBmLmFscGhhID4gLjAwNCAmJiBmLmdyb3cgPiAuMDAxO1xuICAgIGlmICghZGMgJiYgIWRmKSB7IGlmICghY2xlYW4pIHsgZ2wuY2xlYXIoZ2wuQ09MT1JfQlVGRkVSX0JJVCB8IGdsLkRFUFRIX0JVRkZFUl9CSVQpOyBjbGVhbiA9IHRydWU7IH0gcmV0dXJuOyB9XG4gICAgZ2wuZGVwdGhNYXNrKHRydWUpOyBnbC5jbGVhcihnbC5DT0xPUl9CVUZGRVJfQklUIHwgZ2wuREVQVEhfQlVGRkVSX0JJVCk7IGNsZWFuID0gZmFsc2U7IGNvbnN0IGFzcGVjdCA9IFcgLyBIO1xuICAgIGlmIChkYykge1xuICAgICAgLy8gdHdvIG1vZGVscyBuZXZlciBzaGFyZSB0aGUgcGxhY2U6IHRoZSBvbGQgb25lIGZvbGRzIGF3YXkgd2hpbGUgdGhlIG5ldyBvbmUgYnVpbGRzIGl0c2VsZiwgYW5kIGJvdGggdHVybiB3aXRoIHRoZSBzYW1lIG1vdmVtZW50XG4gICAgICBsZW5zKExDLCBhc3BlY3QsIGMub3gsIGMub3kpOyBjb25zdCB2aWV3ID0gW2NhbnZhcy53aWR0aCwgY2FudmFzLmhlaWdodF0sIG9uZSA9IChuYW1lLCBwLCBzaG93LCBleHRyYSkgPT4geyBjb21wb3NlKEEsIHApOyBjbG91ZC5kcmF3KG5hbWUsIHsgbTQ6IEEsIGxlbnM6IExDLCBzaG93LCBhbHBoYTogYy5hbHBoYSwgdGltZSwgczogcC5zLCBhdDogW3AueCB8fCAwLCBwLnkgfHwgMCwgcC56IHx8IDBdLCBzaGFkb3c6IHNoYXJlID4gLjc1LCB2aWV3LCBleWU6IGMuZXllIHx8IDAsIC4uLmV4dHJhIH0pOyB9LCBzYSA9IGMuYS5zcGxpdCgnOicpWzBdLCBzYiA9IGMuYi5zcGxpdCgnOicpWzBdLCBtID0gYy5taXg7XG4gICAgICBpZiAoc2EgPT09IHNiKSBvbmUoc2EsIGMucGEsIGMuc2hvdywgeyByYXc6IChjLmEuZW5kc1dpdGgoJzpyYXcnKSA/IDEgLSBtIDogMCkgKyAoYy5iLmVuZHNXaXRoKCc6cmF3JykgPyBtIDogMCkgfSk7XG4gICAgICBlbHNlIHsgY29uc3QgbGEgPSBMT09LW2MuYV0sIGxiID0gTE9PS1tjLmJdLCB0dXJuID0gKHAsIGwsIHIsIGspID0+ICh7IC4uLnAsIFtsLnNwaW5dOiAocFtsLnNwaW5dIHx8IDApICsgciwgczogcC5zICogayB9KTsgaWYgKG0gPCAuNykgb25lKHNhLCB0dXJuKGMucGEsIGxhLCAxLjI1ICogbSAqIG0sIDEgLSAuMyAqIG0pLCBjLnNob3cgKiAoMSAtIHNzKG0sIC4wMiwgLjY2KSkpOyBpZiAobSA+IC4zKSBvbmUoc2IsIHR1cm4oYy5wYiwgbGIsIC0xLjI1ICogKDEgLSBtKSAqICgxIC0gbSksIC43ICsgLjMgKiBtKSwgYy5zaG93ICogc3MobSwgLjM0LCAuOTgpKTsgfVxuICAgIH1cbiAgICBpZiAoZGYpIHsgY29tcG9zZShGLCBmLnBvc2UpOyBsZW5zKExGLCBhc3BlY3QsIGYub3gsIGYub3kpOyBjb25zdCB1ID0gZmVhdGhlci51OyB1LnVUaW1lID0gdGltZTsgdS51V2luZCA9IGYud2luZCA/PyAxOyB1LnVHcm93ID0gZi5ncm93OyB1LnVCZW5kID0gZi5iZW5kID8/IDE7IHUudUFscGhhID0gZi5hbHBoYTsgdS51TGlnaHQgPSBmLmxpZ2h0IHx8IHUudUxpZ2h0OyB1LnVUaGluID0gZi50aGluID8/IDE7IGZlYXRoZXIuZHJhdyhGLCBMRik7IH1cbiAgfVxuICByZXR1cm4geyBnbCwgY2FudmFzLCBjbG91ZCwgZmVhdGhlciwgcmVzaXplLCBkcmF3LCBnZXQgYXNwZWN0KCkgeyByZXR1cm4gVyAvIEg7IH0sIGdldCBzaXplKCkgeyByZXR1cm4gW1csIEgsIHJhdGlvXTsgfSwgc2V0U2hhcmU6ICh2KSA9PiB7IHNoYXJlID0gdjsgfSwgZ2V0IHNoYXJlKCkgeyByZXR1cm4gc2hhcmU7IH0gfTtcbn1cbiIsICIvLyBUaGUgZGlyZWN0b3IgZGVjaWRlcyB3aGF0IHRoZSBzdGFnZSBzaG93cy4gU2VjdGlvbnMgd2l0aCBhIHBpY3R1cmUgb3duIGFuIGVtcHR5IFwic2xvdFwiIGluIHRoZSBsYXlvdXQgKGRhdGEtc2NlbmUgaW5zaWRlIGRhdGEtc3RvcCkuXG4vLyBUaGUgZGlyZWN0b3IgZml0cyB0aGUgZGF0YSBzZXQgaW50byB0aGF0IHNsb3QgYW5kIHR1cm5zIGl0IGludG8gdGhlIG5leHQgb25lIHdoaWxlIHRoZSBwYWdlIHNjcm9sbHMuIENTUyBwbGFjZXMgdGhlIHNsb3RzLCBzbyBwaG9uZXMgbmVlZCBubyBleHRyYSBjb2RlLlxuaW1wb3J0IHsgTE9PSywgZml0LCBib3ggfSBmcm9tICcuL3N0YWdlLmpzJztcbmltcG9ydCB7IG1hdCwgY29tcG9zZSB9IGZyb20gJy4vY29yZS5qcyc7XG5pbXBvcnQgeyBFWUUgfSBmcm9tICcuL2ZlYXRoZXIuanMnO1xuXG5leHBvcnQgY29uc3QgY2xhbXAgPSAoeCwgYSA9IDAsIGIgPSAxKSA9PiAoeCA8IGEgPyBhIDogeCA+IGIgPyBiIDogeCksIGxlcnAgPSAoYSwgYiwgdCkgPT4gYSArIChiIC0gYSkgKiB0LCBlYXNlID0gKHQpID0+IHQgKiB0ICogKDMgLSAyICogdCksIHNwYW4gPSAoeCwgYSwgYikgPT4gY2xhbXAoKHggLSBhKSAvIChiIC0gYSkpO1xuY29uc3QgaW5PdXQgPSAodCkgPT4gKHQgPCAuNSA/IDQgKiB0ICogdCAqIHQgOiAxIC0gTWF0aC5wb3coLTIgKiB0ICsgMiwgMykgLyAyKTtcbmNvbnN0IEtFWVMgPSBbJ3gnLCAneScsICd6JywgJ3J4JywgJ3J5JywgJ3J6JywgJ3B4JywgJ3B5JywgJ3B6J107XG5leHBvcnQgZnVuY3Rpb24gbWl4UG9zZShwLCBxLCB0KSB7IGNvbnN0IG8gPSB7IHM6IHAucyAqIE1hdGgucG93KHEucyAvIHAucywgdCksIGRvdDogbGVycChwLmRvdCA/PyAxLCBxLmRvdCA/PyAxLCB0KSB9OyBmb3IgKGNvbnN0IGsgb2YgS0VZUykgb1trXSA9IGxlcnAocFtrXSB8fCAwLCBxW2tdIHx8IDAsIHQpOyByZXR1cm4gbzsgfVxuXG5jb25zdCBDSVJDTEUgPSBbLjA4MTgsIC0uMzUsIC4wNV0sIFRNUCA9IG1hdCgpOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIHRoZSBjcm9wIGNpcmNsZSB0aGF0IHRha2VzIHRoZSBwbGFjZSBvZiB0aGUgZmVhdGhlcidzIHB1cGlsXG5jb25zdCBudW0gPSAoY3MsIGssIGQpID0+IHsgY29uc3QgdiA9IHBhcnNlRmxvYXQoY3MuZ2V0UHJvcGVydHlWYWx1ZShrKSk7IHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyB2IDogZDsgfTtcblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VEaXJlY3RvcihzdGFnZSwgeyBjYWxtID0gZmFsc2UsIG9uQnJva2VuID0gKCkgPT4ge30gfSA9IHt9KSB7XG4gIGxldCBzdG9wcyA9IFtdLCBwbHVtZXMgPSBbXSwgZmxpZ2h0ID0gbnVsbCwgVyA9IDEsIEggPSAxLCBsYXN0ID0gbnVsbCwgZnJvbSA9IG51bGwsIHQwID0gMCwgZHVyID0gMCwgZm9yY2VkID0gbnVsbCwgd2FpdGluZyA9IG51bGwsIGdhdGUgPSAxLCBjbG9jayA9IDA7XG4gIGNvbnN0IG1vdXNlID0geyB4OiAwLCB5OiAwLCB0eDogMCwgdHk6IDAsIG9uOiAwLCB3YW50OiAwLCBueDogMCwgbnk6IDAgfSwgZHJhZyA9IHsgcng6IDAsIHJ5OiAwLCB2eDogMCwgdnk6IDAsIG9uOiBmYWxzZSB9LCBib3JuID0gbmV3IE1hcCgpO1xuICBjb25zdCBwYWdlVG9wID0gKGVsLCB5KSA9PiBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS50b3AgKyB5O1xuXG4gIC8vIHJlYWQgdGhlIGxheW91dCBvbmNlOiBhZnRlciBhIHBhZ2UgY2hhbmdlLCBhZnRlciBhIHJlc2l6ZSwgYWZ0ZXIgZm9udHMgYXJyaXZlXG4gIGZ1bmN0aW9uIHJlZnJlc2goeSA9IHdpbmRvdy5zY3JvbGxZKSB7XG4gICAgW1csIEhdID0gW2RvY3VtZW50LmRvY3VtZW50RWxlbWVudC5jbGllbnRXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0XTtcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc3RvcHMpIHsgY29uc3QgY3MgPSBnZXRDb21wdXRlZFN0eWxlKHMuc2xvdCksIGwgPSBMT09LW3MubmFtZV07IHMudHVybiA9IHsgcng6IG51bShjcywgJy0tcngnLCBsLnJ4IHx8IDApLCByeTogbnVtKGNzLCAnLS1yeScsIGwucnkgfHwgMCksIHJ6OiBudW0oY3MsICctLXJ6JywgbC5yeiB8fCAwKSB9OyBzLmhvdyA9IGNzLmdldFByb3BlcnR5VmFsdWUoJy0tZml0JykudHJpbSgpIHx8ICdjb250YWluJzsgcy56b29tID0gbnVtKGNzLCAnLS16b29tJywgMSk7IHMuZG90ID0gbnVtKGNzLCAnLS1kb3QnLCAxKTsgcy50b3AgPSBwYWdlVG9wKHMuZWwsIHkpOyBzLmJvdHRvbSA9IHMudG9wICsgcy5lbC5vZmZzZXRIZWlnaHQ7IHMucGluID0gISFzLnN0aWNreSAmJiBnZXRDb21wdXRlZFN0eWxlKHMuc3RpY2t5KS5wb3NpdGlvbiA9PT0gJ3N0aWNreSc7IH1cbiAgICBmb3IgKGNvbnN0IHAgb2YgcGx1bWVzKSB7IGNvbnN0IGNzID0gZ2V0Q29tcHV0ZWRTdHlsZShwLnNsb3QpOyBwLnR1cm4gPSB7IHJ4OiBudW0oY3MsICctLXJ4JywgMCksIHJ5OiBudW0oY3MsICctLXJ5JywgMCksIHJ6OiBudW0oY3MsICctLXJ6JywgMCkgfTsgcC56b29tID0gbnVtKGNzLCAnLS16b29tJywgMSk7IHAuZmFkZSA9IG51bShjcywgJy0tZmFkZScsIDEpOyBwLndpbmQgPSBudW0oY3MsICctLXdpbmQnLCAxKTsgcC5kcm9wID0gbnVtKGNzLCAnLS1kcm9wJywgMCk7IHAudG9wID0gcGFnZVRvcChwLmVsLCB5KTsgcC5ib3R0b20gPSBwLnRvcCArIHAuZWwub2Zmc2V0SGVpZ2h0OyB9XG4gICAgaWYgKGZsaWdodCkgeyBmbGlnaHQudG9wID0gcGFnZVRvcChmbGlnaHQuZWwsIHkpOyBmbGlnaHQuYm90dG9tID0gZmxpZ2h0LnRvcCArIGZsaWdodC5lbC5vZmZzZXRIZWlnaHQ7IH1cbiAgICBzdG9wcy5mb3JFYWNoKChzLCBpKSA9PiB7IGNvbnN0IG4gPSBzdG9wc1tpICsgMV07IHMubmV4dCA9ICEhbiAmJiBuLnRvcCAtIHMuYm90dG9tIDwgSCAqIC40OyBpZiAobikgbi5wcmV2ID0gcy5uZXh0OyB9KTsgaWYgKHN0b3BzWzBdKSBzdG9wc1swXS5wcmV2ID0gZmFsc2U7XG4gIH1cbiAgZnVuY3Rpb24gc2Nhbihyb290KSB7XG4gICAgc3RvcHMgPSBbLi4ucm9vdC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1zdG9wXScpXS5tYXAoKGVsKSA9PiB7IGNvbnN0IHNsb3QgPSBlbC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1zY2VuZV0nKTsgcmV0dXJuIHsgZWwsIHNsb3QsIG5hbWU6IHNsb3QuZGF0YXNldC5zY2VuZSwgc3RpY2t5OiBzbG90LmNsb3Nlc3QoJ1tkYXRhLXBpbl0nKSwgcHJldjogZmFsc2UsIG5leHQ6IGZhbHNlLCBtaXhlcjogbnVsbCB9OyB9KTtcbiAgICBwbHVtZXMgPSBbLi4ucm9vdC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1wbHVtZV0nKV0ubWFwKChzbG90KSA9PiAoeyBzbG90LCBlbDogc2xvdC5jbG9zZXN0KCdzZWN0aW9uLCBmb290ZXIsIGhlYWRlcicpIHx8IHNsb3QgfSkpOyBjb25zdCBmID0gcm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1mbGlnaHRdJyk7IGZsaWdodCA9IGYgJiYgcGx1bWVzLmxlbmd0aCA/IHsgZWw6IGYgfSA6IG51bGw7IGZvcmNlZCA9IHdhaXRpbmcgPSBudWxsOyByZWZyZXNoKCk7IGxvYWQoKTtcbiAgfVxuICAvLyBzY2VuZXMgYXJyaXZlIG9uZSBhZnRlciB0aGUgb3RoZXI6IHRoZSBuZWFyZXN0IGZpcnN0XG4gIC8vIEEgZmlsZSB0aGF0IGRvZXMgbm90IGNvbWUgaXMgYXNrZWQgZm9yIHR3aWNlIG1vcmUsIHRoZW4gaXRzIHNsb3RzIGdldCB0aGVpciBzdGlsbCBwaWN0dXJlIChvbkJyb2tlbilcbiAgbGV0IHF1ZXVlID0gUHJvbWlzZS5yZXNvbHZlKCksIG5lYXJlc3QgPSAnJywgcm91bmQgPSAwOyBjb25zdCBqb2JzID0gbmV3IE1hcCgpLCBicm9rZW4gPSBuZXcgU2V0KCksIGxhdGVyID0gKG1zKSA9PiBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCBtcykpO1xuICBmdW5jdGlvbiB3YW50KG5hbWUpIHtcbiAgICBjb25zdCBuID0gbmFtZS5zcGxpdCgnOicpWzBdOyBpZiAoam9icy5oYXMobikpIHJldHVybiBqb2JzLmdldChuKTsgY29uc3QgZ2V0ID0gKCkgPT4gc3RhZ2UuY2xvdWQubG9hZChuKSwgZmlyc3QgPSBxdWV1ZS50aGVuKGdldCk7IHF1ZXVlID0gZmlyc3QuY2F0Y2goKCkgPT4gMCk7XG4gICAgY29uc3Qgam9iID0gZmlyc3QuY2F0Y2goKCkgPT4gbGF0ZXIoMTUwMCkudGhlbihnZXQpKS5jYXRjaCgoKSA9PiBsYXRlcig1MDAwKS50aGVuKGdldCkpLnRoZW4oKCkgPT4geyBib3JuLnNldChuLCBjbG9jayk7IHJldHVybiB0cnVlOyB9LCAoKSA9PiB7IGJyb2tlbi5hZGQobik7IG9uQnJva2VuKG4pOyByZXR1cm4gZmFsc2U7IH0pOyBqb2JzLnNldChuLCBqb2IpOyByZXR1cm4gam9iO1xuICB9XG4gIGZ1bmN0aW9uIGxvYWQoKSB7IGNvbnN0IHkgPSB3aW5kb3cuc2Nyb2xsWSwgbmVhciA9IFsuLi5zdG9wc10uc29ydCgoYSwgYikgPT4gTWF0aC5hYnMoYS50b3AgLSB5KSAtIE1hdGguYWJzKGIudG9wIC0geSkpLnNsaWNlKDAsIDIpLCBzID0gbmVhclswXTsgbmVhcmVzdCA9IHMgJiYgcy50b3AgPCB5ICsgSCAmJiBzLmJvdHRvbSA+IHkgPyBzLm5hbWUgOiAnJzsgbmVhci5mb3JFYWNoKCh4KSA9PiB3YW50KHgubmFtZSkpOyB9XG4gIGNvbnN0IGhlcmUgPSAobmFtZSkgPT4geyBjb25zdCBiID0gYm9ybi5nZXQobmFtZS5zcGxpdCgnOicpWzBdKTsgcmV0dXJuIGIgPT09IHVuZGVmaW5lZCA/IDAgOiBjYWxtID8gMSA6IGVhc2Uoc3BhbihjbG9jayAtIGIsIDAsIC45KSk7IH07XG5cbiAgLy8gYSBzbG90IG9uIHRoZSBzY3JlZW4uIHJlc3Q6IHdoZXJlIGl0IHdpbGwgc3RhbmQgb25jZSBpdHMgc2VjdGlvbiBoYXMgc2V0dGxlZCwgc28gdGhlIHBpY3R1cmUgZG9lcyBub3QgcmlkZSBhbG9uZyB3aXRoIHRoZSBwYWdlXG4gIGZ1bmN0aW9uIHJlY3QocywgeSwgcmVzdCkgeyBjb25zdCByID0gcy5zbG90LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpOyBsZXQgdG9wID0gci50b3A7IGlmIChyZXN0ICYmIHMucGluKSB0b3AgKz0gLU1hdGgubWF4KDAsIHMudG9wIC0geSkgKyBNYXRoLm1heCgwLCB5ICsgSCAtIHMuYm90dG9tKTsgcmV0dXJuIHsgb3g6IChyLmxlZnQgKyByLndpZHRoIC8gMikgLyBXICogMiAtIDEsIG95OiAxIC0gKHRvcCArIHIuaGVpZ2h0IC8gMikgLyBIICogMiwgaHc6IHIud2lkdGggLyBILCBoaDogci5oZWlnaHQgLyBIIH07IH1cbiAgZnVuY3Rpb24gcG9zZShzLCByKSB7XG4gICAgY29uc3QgbGl2ZSA9IGNhbG0gPyAwIDogMSwgdHVybiA9IHsgcng6IHMudHVybi5yeCArIGxpdmUgKiAoLW1vdXNlLnkgKiAuMDUgKyBNYXRoLnNpbihjbG9jayAqIC4yMSkgKiAuMDEyKSArIGRyYWcucngsIHJ5OiBzLnR1cm4ucnkgKyBsaXZlICogKG1vdXNlLnggKiAuMDg1ICsgTWF0aC5zaW4oY2xvY2sgKiAuMTYpICogLjA0NSkgKyBkcmFnLnJ5LCByejogcy50dXJuLnJ6IH07XG4gICAgcmV0dXJuIHsgLi4udHVybiwgczogZml0KHMubmFtZSwgcy50dXJuLCByLmh3LCByLmhoLCBzLmhvdykgKiBzLnpvb20sIGRvdDogcy5kb3QgfTtcbiAgfVxuICBjb25zdCBwbHVtZVBvc2UgPSAocCwgcikgPT4geyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAvLyB0aGUgZmVhdGhlciBpcyAxIGxvbmc7IGl0cyBleWUgaXMgaXRzIG93biBvcmlnaW4sIHNvIHRoZSBjYW1lcmEgY2FuIGZseSBpbnRvIGl0XG4gICAgY29uc3QgZSA9IHN0YWdlLmZlYXRoZXIuZXllKDEpLCB0dXJuID0geyByeDogcC50dXJuLnJ4IC0gKGNhbG0gPyAwIDogbW91c2UueSAqIC4xMCksIHJ5OiBwLnR1cm4ucnkgKyAoY2FsbSA/IDAgOiBtb3VzZS54ICogLjE2KSwgcno6IHAudHVybi5yeiB9LCBzID0gci5oaCAqIDIgKiBwLnpvb207IGNvbXBvc2UoVE1QLCB7IC4uLnR1cm4sIHMgfSk7XG4gICAgY29uc3QgZHggPSBlWzBdLCBkeSA9IGVbMV0gLSAuNTsgcmV0dXJuIHsgLi4udHVybiwgcywgcHg6IGVbMF0sIHB5OiBlWzFdLCB4OiBUTVBbMF0gKiBkeCArIFRNUFs0XSAqIGR5LCB5OiBUTVBbMV0gKiBkeCArIFRNUFs1XSAqIGR5LCB6OiBUTVBbMl0gKiBkeCArIFRNUFs2XSAqIGR5IH07XG4gIH07XG4gIGNvbnN0IHNpbmsgPSAocCwgeSkgPT4gKHAuZHJvcCA/IHAuZHJvcCAqIEggKiBpbk91dChzcGFuKHksIEggKiAuMSwgSCAqIC43MikpIDogMCk7ICAgICAgLy8gaG93IGZhciB0aGUgb3BlbmluZyBmZWF0aGVyIGhhcyBtb3ZlZCBkb3duIGJ5IGl0c2VsZlxuXG4gIGZ1bmN0aW9uIGxpdmUoeSkge1xuICAgIGxldCBjID0gbnVsbCwgZiA9IG51bGw7IGNvbnN0IFMgPSB7IGM6IG51bGwsIGY6IG51bGwgfTtcbiAgICBjb25zdCBwID0gZmxpZ2h0ID8gc3Bhbih5LCBmbGlnaHQudG9wLCBmbGlnaHQuYm90dG9tIC0gSCkgOiAwLCBpbkZsaWdodCA9IGZsaWdodCAmJiB5ID4gZmxpZ2h0LnRvcCAtIDEgJiYgcCA8IDE7XG4gICAgLy8gY2xvdWRcbiAgICBpZiAoZm9yY2VkKSB7IGNvbnN0IHMgPSBmb3JjZWQsIHIgPSByZWN0KHMsIHksIGZhbHNlKSwgayA9IGhlcmUocy5uYW1lKTsgaWYgKGspIGMgPSB7IGE6IHMubmFtZSwgYjogcy5uYW1lLCBwYTogcG9zZShzLCByKSwgbWl4OiAwLCBzaG93OiBrLCBhbHBoYTogMSwgb3g6IHIub3gsIG95OiByLm95IH07IGlmIChjKSBjLnBiID0gYy5wYTsgfVxuICAgIGVsc2Uge1xuICAgICAgbGV0IGkgPSAtMSwgdCA9IDA7IGZvciAobGV0IGogPSAwOyBqIDwgc3RvcHMubGVuZ3RoOyBqKyspIHsgY29uc3QgcyA9IHN0b3BzW2pdLCBmaXJzdCA9IHMudG9wIDw9IEggKiAuMywgayA9IGZpcnN0ID8gMSA6IHNwYW4oeSArIEggKiAuOTIgLSBzLnRvcCwgMCwgSCAqIC42Nik7IGlmIChrID4gMCkgeyBpID0gajsgdCA9IGs7IH0gfVxuICAgICAgaWYgKGkgPj0gMCAmJiAhaW5GbGlnaHQpIHtcbiAgICAgICAgY29uc3QgQiA9IHN0b3BzW2ldLCBBID0gQi5wcmV2ICYmIHQgPCAxID8gc3RvcHNbaSAtIDFdIDogbnVsbCwgb3V0ID0gQi5uZXh0ID8gMSA6IGVhc2Uoc3BhbihCLmJvdHRvbSAtIHksIEggKiAuMDYsIEggKiAuNikpLCByYiA9IHJlY3QoQiwgeSwgISFBIHx8IEIubmV4dCB8fCAoZmxpZ2h0ICYmIGkgPT09IDApKSwga2IgPSBoZXJlKEIubmFtZSk7IHdhbnQoQi5uYW1lKTsgaWYgKHN0b3BzW2kgKyAxXSkgd2FudChzdG9wc1tpICsgMV0ubmFtZSk7XG4gICAgICAgIGNvbnN0IGxpdCA9IGZsaWdodCAmJiBpID09PSAwICYmIHkgPj0gZmxpZ2h0LmJvdHRvbSAtIEggPyAxIDogdDtcbiAgICAgICAgaWYgKEEgJiYgaGVyZShBLm5hbWUpICYmIGtiKSB7IGNvbnN0IHJhID0gcmVjdChBLCB5LCB0cnVlKSwgbSA9IGVhc2UodCk7IGMgPSB7IGE6IEEubmFtZSwgYjogQi5uYW1lLCBwYTogcG9zZShBLCByYSksIHBiOiBwb3NlKEIsIHJiKSwgbWl4OiBtLCBzaG93OiBsZXJwKGhlcmUoQS5uYW1lKSwga2IsIG0pICogb3V0LCBhbHBoYTogQS5waW4gPyAxIDogMSAtIC42NiAqIE1hdGguc2luKE1hdGguUEkgKiBtKSwgb3g6IGxlcnAocmEub3gsIHJiLm94LCBtKSwgb3k6IGxlcnAocmEub3ksIHJiLm95LCBtKSB9OyB9XG4gICAgICAgIGVsc2UgaWYgKEEgJiYgaGVyZShBLm5hbWUpKSB7IGNvbnN0IHJhID0gcmVjdChBLCB5LCB0cnVlKTsgYyA9IHsgYTogQS5uYW1lLCBiOiBBLm5hbWUsIHBhOiBwb3NlKEEsIHJhKSwgbWl4OiAwLCBzaG93OiAxIC0gZWFzZSh0KSwgYWxwaGE6IDEsIG94OiByYS5veCwgb3k6IHJhLm95IH07IGMucGIgPSBjLnBhOyB9XG4gICAgICAgIGVsc2UgaWYgKGtiKSB7IGMgPSB7IGE6IEIubmFtZSwgYjogQi5uYW1lLCBwYTogcG9zZShCLCByYiksIG1peDogMCwgc2hvdzogZWFzZShsaXQpICoga2IgKiBvdXQsIGFscGhhOiAxLCBveDogcmIub3gsIG95OiByYi5veSB9OyBjLnBiID0gYy5wYTsgaWYgKEIubWl4ZXIpIHsgY29uc3QgeCA9IEIubWl4ZXIoKTsgYy5hID0geC5hOyBjLmIgPSB4LmI7IGMubWl4ID0geC5taXg7IGMuZmx5ID0geC5mbHkgPz8gMDsgfSB9XG4gICAgICB9XG4gICAgfVxuICAgIC8vIGZlYXRoZXJcbiAgICBpZiAoIWluRmxpZ2h0KSBmb3IgKGNvbnN0IHEgb2YgcGx1bWVzKSB7XG4gICAgICBjb25zdCBuZXh0ID0gZmxpZ2h0ICYmIHEgPT09IHBsdW1lc1swXSwgYSA9IChxLnRvcCA8PSBIICogLjMgPyAxIDogc3Bhbih5ICsgSCAqIC45NSAtIHEudG9wLCAwLCBIICogLjUpKSAqIChuZXh0ID8gKHkgPCBmbGlnaHQudG9wID8gMSA6IDApIDogc3BhbihxLmJvdHRvbSAtIHksIEggKiAuMDUsIEggKiAuNTUpKTsgaWYgKGEgPD0gMCkgY29udGludWU7XG4gICAgICBjb25zdCByID0gcS5zbG90LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLCB1cCA9IG5leHQgPyB5ICsgc2luayhxLCB5KSA6IDA7IGYgPSB7IHBvc2U6IHBsdW1lUG9zZShxLCB7IGhoOiByLmhlaWdodCAvIEggfSksIGFscGhhOiBlYXNlKGEpICogcS5mYWRlLCBveDogKHIubGVmdCArIHIud2lkdGggLyAyKSAvIFcgKiAyIC0gMSwgb3k6IDEgLSAoci50b3AgKyB1cCArIHIuaGVpZ2h0IC8gMikgLyBIICogMiwgZ3JvdzogMSwgYmVuZDogMSwgd2luZDogcS53aW5kIH07XG4gICAgfVxuICAgIGlmIChpbkZsaWdodCkge1xuICAgICAgY29uc3QgcSA9IHBsdW1lc1swXSwgciA9IHEuc2xvdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSwgUCA9IHBsdW1lUG9zZShxLCB7IGhoOiByLmhlaWdodCAvIEggfSksIGsgPSBpbk91dChzcGFuKHAsIDAsIC40NykpLCBveCA9IChyLmxlZnQgKyByLndpZHRoIC8gMikgLyBXICogMiAtIDEsIG95ID0gMSAtIChyLnRvcCArIHkgKyBzaW5rKHEsIHkpICsgci5oZWlnaHQgLyAyKSAvIEggKiAyO1xuICAgICAgY29uc3QgRSA9IHsgcHg6IFAucHgsIHB5OiBQLnB5LCBzOiAyMSwgcng6IDAsIHJ5OiAwLCByejogUC5yeiAqIC40IH07IGYgPSB7IHBvc2U6IG1peFBvc2UoUCwgRSwgayksIG94OiBsZXJwKG94LCAwLCBrKSwgb3k6IGxlcnAob3ksIDAsIGspLCBhbHBoYTogbGVycChxLmZhZGUsIDEsIGspICogKDEgLSBzcGFuKHAsIC40NywgLjU2KSksIGdyb3c6IDEsIGJlbmQ6IDEsIHdpbmQ6IHEud2luZCAqICgxIC0gaykgfTtcbiAgICAgIGNvbnN0IHMgPSBzdG9wc1swXTsgd2FudChzLm5hbWUpOyBpZiAoc3RvcHNbMV0pIHdhbnQoc3RvcHNbMV0ubmFtZSk7XG4gICAgICBpZiAocyAmJiBoZXJlKHMubmFtZSkgJiYgcCA+IC40Mikge1xuICAgICAgICBjb25zdCBycyA9IHJlY3QocywgeSwgdHJ1ZSksIGVuZCA9IHBvc2UocywgcnMpLCBnID0gc3BhbihwLCAuNSwgMSksIHogPSBpbk91dChnKSwgdGlsdCA9IGVhc2Uoc3BhbihnLCAuMywgMSkpOyBjb21wb3NlKFRNUCwgeyAuLi5lbmQgfSk7IGNvbnN0IGF0ID0gWzAsIDEsIDJdLm1hcCgoaSkgPT4gVE1QW2ldICogQ0lSQ0xFWzBdICsgVE1QWzQgKyBpXSAqIENJUkNMRVsxXSArIFRNUFs4ICsgaV0gKiBDSVJDTEVbMl0pO1xuICAgICAgICBjID0geyBhOiBzLm5hbWUsIGI6IHMubmFtZSwgcGE6IHsgcng6IGVuZC5yeCAqIHRpbHQsIHJ5OiBlbmQucnkgKiB0aWx0LCByejogZW5kLnJ6ICogdGlsdCwgczogMTUuNSAqIE1hdGgucG93KGVuZC5zIC8gMTUuNSwgeiksIHg6IGF0WzBdICogeiwgeTogYXRbMV0gKiB6LCB6OiBhdFsyXSAqIHosIHB4OiBDSVJDTEVbMF0sIHB5OiBDSVJDTEVbMV0sIHB6OiBDSVJDTEVbMl0sIGRvdDogbGVycCgxLjYsIGVuZC5kb3QsIGVhc2Uoc3BhbihnLCAwLCAuNCkpKSB9LCBtaXg6IDAsIHNob3c6IDEsIGFscGhhOiBoZXJlKHMubmFtZSkgKiBzcGFuKHAsIC40NCwgLjUpLCBleWU6IDEgLSBzcGFuKGcsIC4wNiwgLjUpLCBveDogcnMub3ggKiB6LCBveTogcnMub3kgKiB6IH07IGMucGIgPSBjLnBhO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYykgeyBjLnRvdWNoID0gY2FsbSB8fCBtb3VzZS5vbiA8IC4wMSA/IG51bGwgOiBbbW91c2UubngsIG1vdXNlLm55LCBXIC8gSCwgbW91c2Uub25dOyBTLmMgPSBjOyB9IFMuZiA9IGY7IHJldHVybiBTO1xuICB9XG5cbiAgLy8gZnJvbSB3aGF0IHdhcyBvbiB0aGUgc2NyZWVuIHRvIHdoYXQgdGhlIG5ldyBwYWdlIChvciB0aGUgbmV3bHkgY2hvc2VuIHByb2plY3QpIHdhbnRzXG4gIGZ1bmN0aW9uIGJsZW5kKFgsIFksIHQpIHtcbiAgICBjb25zdCBTID0geyBjOiBudWxsLCBmOiBudWxsIH0sIHggPSBYLmMgJiYgWC5jLnNob3cgKiBYLmMuYWxwaGEgPiAuMDIgPyBYLmMgOiBudWxsLCB5ID0gWS5jICYmIFkuYy5zaG93ICogWS5jLmFscGhhID4gLjAwMiA/IFkuYyA6IG51bGwsIGUgPSBpbk91dCh0KTtcbiAgICBjb25zdCBvbmUgPSAoYykgPT4geyBjb25zdCBmYXIgPSBjLm1peCA+IC41OyByZXR1cm4geyBuOiBmYXIgPyBjLmIgOiBjLmEsIHA6IGZhciA/IGMucGIgOiBjLnBhIH07IH07XG4gICAgaWYgKHggJiYgeSkgeyBjb25zdCBhID0gb25lKHgpLCBiID0gb25lKHkpLCBtb3ZlID0geyBveDogbGVycCh4Lm94LCB5Lm94LCBlKSwgb3k6IGxlcnAoeC5veSwgeS5veSwgZSksIHNob3c6IGxlcnAoeC5zaG93LCB5LnNob3csIGUpLCBhbHBoYTogbGVycCh4LmFscGhhLCB5LmFscGhhLCBlKSwgdG91Y2g6IHkudG91Y2ggfTsgaWYgKGEubiA9PT0gYi5uKSB7IGNvbnN0IHAgPSBtaXhQb3NlKGEucCwgYi5wLCBlKTsgUy5jID0geyBhOiBhLm4sIGI6IGEubiwgcGE6IHAsIHBiOiBwLCBtaXg6IDAsIC4uLm1vdmUgfTsgfSBlbHNlIFMuYyA9IHsgYTogYS5uLCBiOiBiLm4sIHBhOiBhLnAsIHBiOiBiLnAsIG1peDogZSwgLi4ubW92ZSB9OyB9XG4gICAgZWxzZSBpZiAoeSkgUy5jID0geyAuLi55LCBzaG93OiB5LnNob3cgKiBlYXNlKHNwYW4odCwgLjE1LCAxKSkgfTsgZWxzZSBpZiAoeCkgUy5jID0geyAuLi54LCBzaG93OiB4LnNob3cgKiAoMSAtIGVhc2Uoc3Bhbih0LCAwLCAuNykpKSB9O1xuICAgIGNvbnN0IGYgPSBYLmYgJiYgWC5mLmFscGhhID4gLjAyID8gWC5mIDogbnVsbCwgZyA9IFkuZiAmJiBZLmYuYWxwaGEgPiAuMDAyID8gWS5mIDogbnVsbDtcbiAgICBpZiAoZiAmJiBnKSBTLmYgPSB7IC4uLmcsIHBvc2U6IG1peFBvc2UoZi5wb3NlLCBnLnBvc2UsIGUpLCBveDogbGVycChmLm94LCBnLm94LCBlKSwgb3k6IGxlcnAoZi5veSwgZy5veSwgZSksIGFscGhhOiBsZXJwKGYuYWxwaGEsIGcuYWxwaGEsIGUpLCB3aW5kOiBsZXJwKGYud2luZCA/PyAxLCBnLndpbmQgPz8gMSwgZSkgfTtcbiAgICBlbHNlIGlmIChnKSBTLmYgPSB7IC4uLmcsIGdyb3c6IGVhc2UodCksIGFscGhhOiBnLmFscGhhICogc3Bhbih0LCAuMDUsIC40KSB9OyBlbHNlIGlmIChmKSBTLmYgPSB7IC4uLmYsIGFscGhhOiBmLmFscGhhICogKDEgLSBlYXNlKHNwYW4odCwgMCwgLjYpKSkgfTtcbiAgICByZXR1cm4gUztcbiAgfVxuXG4gIGNvbnN0IGFwaSA9IHtcbiAgICBzY2FuLCByZWZyZXNoLCB3YW50LCBicm9rZW4sIGdldCBuZWFyZXN0KCkgeyByZXR1cm4gZm9yY2VkID8gZm9yY2VkLm5hbWUgOiBuZWFyZXN0OyB9LCBnYXRlOiAodikgPT4geyBnYXRlID0gdjsgfSwgZ2V0IGxhc3QoKSB7IHJldHVybiBsYXN0OyB9LCBnZXQgc2l6ZSgpIHsgcmV0dXJuIFtXLCBIXTsgfSxcbiAgICBzdG9wOiAoaSkgPT4gc3RvcHNbaV0sIGZpbmQ6IChlbCkgPT4gc3RvcHMuZmluZCgocykgPT4gcy5lbCA9PT0gZWwgfHwgcy5zbG90ID09PSBlbCksXG4gICAgLy8gaG9sZCB0aGUgcHJlc2VudCBwaWN0dXJlLCB0aGVuIGxldCBpdCB0cmF2ZWwgaW50byB3aGF0ZXZlciB0aGUgcGFnZSBhc2tzIGZvciBuZXh0XG4gICAgaG9sZCgpIHsgcm91bmQrKzsgZnJvbSA9IGxhc3QgJiYgeyBjOiBsYXN0LmMgJiYgeyAuLi5sYXN0LmMgfSwgZjogbGFzdC5mICYmIHsgLi4ubGFzdC5mIH0gfTsgdDAgPSBJbmZpbml0eTsgZHVyID0gMTsgfSxcbiAgICByZWxlYXNlKG1zID0gMTAwMCkgeyB0MCA9IGNsb2NrOyBkdXIgPSBtcyAvIDEwMDA7IGlmIChjYWxtKSBmcm9tID0gbnVsbDsgfSxcbiAgICAvLyBzaG93IG9uZSBkYXRhIHNldCBpbiBhIHNsb3QsIG5vIG1hdHRlciB3aGVyZSB0aGUgcGFnZSBzdGFuZHMgKHVzZWQgYnkgdGhlIHByb2plY3QgbGlzdClcbiAgICBwZWVrKG5hbWUsIHNsb3QpIHtcbiAgICAgIGNvbnN0IGdvID0gKG4pID0+IHsgY29uc3QgY3MgPSBnZXRDb21wdXRlZFN0eWxlKHNsb3QpLCBsID0gTE9PS1tuXSwgam9iID0gd2FudChuKTsgYXBpLmhvbGQoKTsgY29uc3QgbWluZSA9IHJvdW5kOyBmb3JjZWQgPSB7IG5hbWU6IG4sIHNsb3QsIGVsOiBzbG90LCB0dXJuOiB7IHJ4OiBsLnJ4IHx8IDAsIHJ5OiBsLnJ5IHx8IDAsIHJ6OiBsLnJ6IHx8IDAgfSwgaG93OiBjcy5nZXRQcm9wZXJ0eVZhbHVlKCctLWZpdCcpLnRyaW0oKSB8fCAnY29udGFpbicsIHpvb206IG51bShjcywgJy0tem9vbScsIDEpLCBkb3Q6IDEgfTsgaWYgKHN0YWdlLmNsb3VkLmhhcyhuKSkgYXBpLnJlbGVhc2UoOTUwKTsgZWxzZSBQcm9taXNlLnJhY2UoW2pvYiwgbGF0ZXIoMTIwMCldKS50aGVuKCgpID0+IHsgaWYgKG1pbmUgPT09IHJvdW5kKSBhcGkucmVsZWFzZSg5NTApOyB9KTsgfTtcbiAgICAgIGlmICghbmFtZSkgeyBhcGkuaG9sZCgpOyBmb3JjZWQgPSB3YWl0aW5nID0gbnVsbDsgYXBpLnJlbGVhc2UoNzAwKTsgcmV0dXJuOyB9IGlmIChmb3JjZWQgJiYgZm9yY2VkLm5hbWUgPT09IG5hbWUpIHsgd2FpdGluZyA9IG51bGw7IHJldHVybjsgfVxuICAgICAgaWYgKGZyb20gJiYgdDAgIT09IEluZmluaXR5ICYmIGNsb2NrIC0gdDAgPCBkdXIgKiAuODUpIHsgd2FpdGluZyA9IHsgZ28sIG5hbWUgfTsgZHVyID0gTWF0aC5taW4oZHVyLCBjbG9jayAtIHQwICsgLjIyKTsgfSBlbHNlIGdvKG5hbWUpO1xuICAgIH0sXG4gICAgcG9pbnRlcih4LCB5LCBvbikgeyBtb3VzZS50eCA9IHggLyBXICogMiAtIDE7IG1vdXNlLnR5ID0gMSAtIHkgLyBIICogMjsgbW91c2Uud2FudCA9IG9uID8gMSA6IDA7IH0sXG4gICAgZHJhZyhkeCwgZHkpIHsgZHJhZy52eSA9IGR4IC8gVyAqIDMuMjsgZHJhZy52eCA9IGR5IC8gSCAqIDEuNjsgZHJhZy5yeSA9IGNsYW1wKGRyYWcucnkgKyBkcmFnLnZ5LCAtMS40LCAxLjQpOyBkcmFnLnJ4ID0gY2xhbXAoZHJhZy5yeCArIGRyYWcudngsIC0uNSwgLjUpOyBkcmFnLm9uID0gdHJ1ZTsgfSwgZHJvcCgpIHsgZHJhZy5vbiA9IGZhbHNlOyB9LFxuICAgIGZyYW1lKG5vdywgeSkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbiguMDUsIG5vdyAtIGNsb2NrIHx8IC4wMTYpOyBjbG9jayA9IG5vdzsgY29uc3QgayA9IDEgLSBNYXRoLmV4cCgtZHQgKiA1KTsgbW91c2UueCArPSAobW91c2UudHggLSBtb3VzZS54KSAqIGs7IG1vdXNlLnkgKz0gKG1vdXNlLnR5IC0gbW91c2UueSkgKiBrOyBtb3VzZS5vbiArPSAobW91c2Uud2FudCAtIG1vdXNlLm9uKSAqIGs7IGNvbnN0IHEgPSAxIC0gTWF0aC5leHAoLWR0ICogMTQpOyBtb3VzZS5ueCArPSAobW91c2UudHggLSBtb3VzZS5ueCkgKiBxOyBtb3VzZS5ueSArPSAobW91c2UudHkgLSBtb3VzZS5ueSkgKiBxO1xuICAgICAgaWYgKCFkcmFnLm9uKSB7IGRyYWcucnkgKz0gZHJhZy52eTsgZHJhZy5yeCArPSBkcmFnLnZ4OyBkcmFnLnZ5ICo9IC45NDsgZHJhZy52eCAqPSAuOTsgY29uc3QgYiA9IE1hdGguZXhwKC1kdCAqIC41NSk7IGRyYWcucnkgKj0gYjsgZHJhZy5yeCAqPSBNYXRoLmV4cCgtZHQgKiAxLjQpOyB9XG4gICAgICBsZXQgUyA9IGxpdmUoeSk7IGlmIChmcm9tKSB7IGNvbnN0IHQgPSB0MCA9PT0gSW5maW5pdHkgPyAwIDogc3Bhbihub3cgLSB0MCwgMCwgZHVyKTsgUyA9IHQwID09PSBJbmZpbml0eSA/IGZyb20gOiB0IDwgMSA/IGJsZW5kKGZyb20sIFMsIHQpIDogUzsgaWYgKHQgPj0gMSkgeyBmcm9tID0gbnVsbDsgaWYgKHdhaXRpbmcpIHsgY29uc3QgdyA9IHdhaXRpbmc7IHdhaXRpbmcgPSBudWxsOyB3LmdvKHcubmFtZSk7IH0gfSB9XG4gICAgICBsYXN0ID0gUzsgY29uc3QgZiA9IFMuZiAmJiBnYXRlIDwgMSA/IHsgLi4uUy5mLCBncm93OiBTLmYuZ3JvdyAqIGdhdGUgfSA6IFMuZjsgaWYgKGYpIGYubGlnaHQgPSBbLjI1ICsgbW91c2UueCAqIC41NSwgLjM1ICsgbW91c2UueSAqIC40NV07IHN0YWdlLmRyYXcoUy5jLCBmLCBub3cpOyByZXR1cm4gISEoUy5jIHx8IFMuZik7XG4gICAgfSxcbiAgfTtcbiAgcmV0dXJuIGFwaTtcbn1cbmV4cG9ydCB7IGJveCwgRVlFIH07XG4iLCAiLy8gTW92ZXMgYmV0d2VlbiBwYWdlcyB3aXRob3V0IGEgcmVsb2FkLCBzbyB0aGUgY2FudmFzIHN0YXlzIGFuZCBvbmUgcGljdHVyZSBjYW4gdHJhdmVsIGludG8gdGhlIG5leHQgcGFnZS5cbi8vIEV2ZXJ5IGxpbmsgd29ya3Mgd2l0aG91dCB0aGlzIGZpbGUgdG9vOiB0aGV5IGFyZSBvcmRpbmFyeSBhZGRyZXNzZXMuXG5jb25zdCBwYWdlcyA9IG5ldyBNYXAoKSwgcGFyc2VyID0gbmV3IERPTVBhcnNlcigpLCBrZXkgPSAodSkgPT4gdS5wYXRobmFtZSArIHUuc2VhcmNoO1xuZXhwb3J0IGZ1bmN0aW9uIGZldGNoUGFnZSh1KSB7IGNvbnN0IGsgPSBrZXkodSk7IGlmICghcGFnZXMuaGFzKGspKSB7IGNvbnN0IHAgPSBmZXRjaChrLCB7IGNyZWRlbnRpYWxzOiAnc2FtZS1vcmlnaW4nIH0pLnRoZW4oKHIpID0+IHsgaWYgKCFyLm9rKSB0aHJvdyBuZXcgRXJyb3IoU3RyaW5nKHIuc3RhdHVzKSk7IHJldHVybiByLnRleHQoKTsgfSk7IHAuY2F0Y2goKCkgPT4gcGFnZXMuZGVsZXRlKGspKTsgcGFnZXMuc2V0KGssIHApOyB9IHJldHVybiBwYWdlcy5nZXQoayk7IH1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VSb3V0ZXIoeyBsZWF2ZSwgZW50ZXIsIHNjcm9sbFRvLCB5LCB3YXJtOiByZWFkeSA9ICgpID0+IHt9IH0pIHtcbiAgbGV0IGJ1c3kgPSBmYWxzZSwgbmV4dCA9IG51bGwsIG5vdyA9IG5ldyBVUkwobG9jYXRpb24uaHJlZiksIHRpY2sgPSBoaXN0b3J5LnN0YXRlPy5uID8/IDA7IGhpc3Rvcnkuc2Nyb2xsUmVzdG9yYXRpb24gPSAnbWFudWFsJzsgaWYgKGhpc3Rvcnkuc3RhdGU/Lm4gPT09IHVuZGVmaW5lZCkgaGlzdG9yeS5yZXBsYWNlU3RhdGUoeyBuOiAwLCB5OiAwIH0sICcnKTtcbiAgY29uc3QgaW5zaWRlID0gKGEpID0+IHsgaWYgKCFhIHx8IGEudGFyZ2V0ID09PSAnX2JsYW5rJyB8fCBhLmhhc0F0dHJpYnV0ZSgnZG93bmxvYWQnKSB8fCBhLm9yaWdpbiAhPT0gbG9jYXRpb24ub3JpZ2luKSByZXR1cm4gbnVsbDsgY29uc3QgdSA9IG5ldyBVUkwoYS5ocmVmKTsgcmV0dXJuIC9cXC5cXHd7Miw1fSQvLnRlc3QodS5wYXRobmFtZSkgJiYgIXUucGF0aG5hbWUuZW5kc1dpdGgoJy5odG1sJykgPyBudWxsIDogdTsgfTtcbiAgY29uc3Qgc2F2ZSA9ICgpID0+IGhpc3RvcnkucmVwbGFjZVN0YXRlKHsgLi4uaGlzdG9yeS5zdGF0ZSwgeTogTWF0aC5yb3VuZCh5KCkpIH0sICcnKTtcblxuICBhc3luYyBmdW5jdGlvbiBnbyh1LCB7IHB1c2ggPSB0cnVlLCB0b3AgPSBudWxsLCBmcm9tID0gbnVsbCB9ID0ge30pIHtcbiAgICBpZiAoYnVzeSkgeyBuZXh0ID0gW3UsIHsgcHVzaCwgdG9wLCBmcm9tIH1dOyByZXR1cm47IH0gYnVzeSA9IHRydWU7IGlmIChwdXNoKSBzYXZlKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhZ2UgPSBmZXRjaFBhZ2UodSk7IHBhZ2UudGhlbihyZWFkeSwgKCkgPT4gMCk7IGF3YWl0IGxlYXZlKGZyb20pOyBjb25zdCBodG1sID0gYXdhaXQgcGFnZSwgZG9jID0gcGFyc2VyLnBhcnNlRnJvbVN0cmluZyhodG1sLCAndGV4dC9odG1sJyksIG1haW4gPSBkb2MucXVlcnlTZWxlY3RvcignbWFpbicpOyBpZiAoIW1haW4pIHRocm93IG5ldyBFcnJvcignbm8gbWFpbicpO1xuICAgICAgaWYgKHB1c2gpIGhpc3RvcnkucHVzaFN0YXRlKHsgbjogKyt0aWNrLCB5OiAwIH0sICcnLCB1LnBhdGhuYW1lICsgdS5zZWFyY2ggKyB1Lmhhc2gpOyBub3cgPSBuZXcgVVJMKGxvY2F0aW9uLmhyZWYpO1xuICAgICAgZG9jdW1lbnQudGl0bGUgPSBkb2MudGl0bGU7IGZvciAoY29uc3QgcyBvZiBbJ21ldGFbbmFtZT1kZXNjcmlwdGlvbl0nLCAnbGlua1tyZWw9Y2Fub25pY2FsXSddKSB7IGNvbnN0IGEgPSBkb2N1bWVudC5oZWFkLnF1ZXJ5U2VsZWN0b3IocyksIGIgPSBkb2MuaGVhZC5xdWVyeVNlbGVjdG9yKHMpOyBpZiAoYSAmJiBiKSBmb3IgKGNvbnN0IG4gb2YgWydjb250ZW50JywgJ2hyZWYnXSkgaWYgKGIuaGFzQXR0cmlidXRlKG4pKSBhLnNldEF0dHJpYnV0ZShuLCBiLmdldEF0dHJpYnV0ZShuKSk7IH1cbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ21haW4nKS5yZXBsYWNlV2l0aChkb2N1bWVudC5hZG9wdE5vZGUobWFpbikpOyBkb2N1bWVudC5ib2R5LmRhdGFzZXQucGFnZSA9IGRvYy5ib2R5LmRhdGFzZXQucGFnZTsgZG9jdW1lbnQuYm9keS5jbGFzc05hbWUgPSBkb2MuYm9keS5jbGFzc05hbWU7IGF3YWl0IGVudGVyKHsgaGFzaDogdS5oYXNoLCB0b3AgfSk7XG4gICAgfSBjYXRjaCAoZSkgeyBsb2NhdGlvbi5ocmVmID0gdS5ocmVmOyByZXR1cm47IH1cbiAgICBidXN5ID0gZmFsc2U7IGlmIChuZXh0KSB7IGNvbnN0IG4gPSBuZXh0OyBuZXh0ID0gbnVsbDsgZ28oLi4ubik7IH1cbiAgfVxuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgaWYgKGUuZGVmYXVsdFByZXZlbnRlZCB8fCBlLmJ1dHRvbiB8fCBlLm1ldGFLZXkgfHwgZS5jdHJsS2V5IHx8IGUuc2hpZnRLZXkgfHwgZS5hbHRLZXkpIHJldHVybjsgY29uc3QgYSA9IGUudGFyZ2V0LmNsb3Nlc3QoJ2FbaHJlZl0nKSwgdSA9IGluc2lkZShhKTsgaWYgKCF1KSByZXR1cm47IGUucHJldmVudERlZmF1bHQoKTtcbiAgICBpZiAoa2V5KHUpID09PSBrZXkobmV3IFVSTChsb2NhdGlvbi5ocmVmKSkpIHsgaWYgKHUuaGFzaCAhPT0gbG9jYXRpb24uaGFzaCkgeyBzYXZlKCk7IGhpc3RvcnkucHVzaFN0YXRlKHsgbjogKyt0aWNrLCB5OiAwIH0sICcnLCB1LmhyZWYpOyB9IG5vdyA9IG5ldyBVUkwobG9jYXRpb24uaHJlZik7IHNjcm9sbFRvKHUuaGFzaCwgYSk7IH0gZWxzZSBnbyh1LCB7IGZyb206IGEgfSk7XG4gIH0pO1xuICBhZGRFdmVudExpc3RlbmVyKCdwb3BzdGF0ZScsIChlKSA9PiB7IGNvbnN0IHUgPSBuZXcgVVJMKGxvY2F0aW9uLmhyZWYpLCB0b3AgPSBlLnN0YXRlPy55ID8/IDA7IHRpY2sgPSBlLnN0YXRlPy5uID8/IHRpY2s7IGlmIChrZXkodSkgPT09IGtleShub3cpKSB7IG5vdyA9IHU7IHNjcm9sbFRvKHRvcCk7IH0gZWxzZSBnbyh1LCB7IHB1c2g6IGZhbHNlLCB0b3AgfSk7IH0pO1xuICBjb25zdCB3YXJtID0gKGUpID0+IHsgY29uc3QgdSA9IGluc2lkZShlLnRhcmdldC5jbG9zZXN0Py4oJ2FbaHJlZl0nKSk7IGlmICh1ICYmIGtleSh1KSAhPT0ga2V5KG5ldyBVUkwobG9jYXRpb24uaHJlZikpICYmICFuYXZpZ2F0b3IuY29ubmVjdGlvbj8uc2F2ZURhdGEpIGZldGNoUGFnZSh1KS50aGVuKGUudHlwZSA9PT0gJ3RvdWNoc3RhcnQnIHx8IGUucG9pbnRlclR5cGUgPT09ICd0b3VjaCcgPyB1bmRlZmluZWQgOiByZWFkeSkuY2F0Y2goKCkgPT4gMCk7IH07IGZvciAoY29uc3QgdCBvZiBbJ3BvaW50ZXJvdmVyJywgJ2ZvY3VzaW4nLCAndG91Y2hzdGFydCddKSBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKHQsIHdhcm0sIHsgcGFzc2l2ZTogdHJ1ZSB9KTsgYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCBzYXZlKTtcbiAgcmV0dXJuIHsgZ286IChocmVmLCBvKSA9PiBnbyhuZXcgVVJMKGhyZWYsIGxvY2F0aW9uLmhyZWYpLCBvKSwgc2F2ZSwgZ2V0IGJ1c3koKSB7IHJldHVybiBidXN5OyB9IH07XG59XG4iLCAiLy8gVGhpbmdzIHRoYXQgYXBwZWFyIHdoZW4gdGhleSBjb21lIGludG8gdmlldywgY2hhcHRlcnMgdGhhdCBzd2l0Y2ggb24gd2hpbGUgdGhleSBhcmUgcGlubmVkLCBhbmQgdGhlIHN0YXRlIG9mIHRoZSBtZW51IGJhci5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlUmV2ZWFscyh7IHN0aWxsIH0pIHtcbiAgbGV0IGlvID0gbnVsbDsgY29uc3Qgc2hvdyA9IChlbCkgPT4gZWwuY2xhc3NMaXN0LmFkZCgnci1pbicpO1xuICByZXR1cm4ge1xuICAgIHNjYW4ocm9vdCkge1xuICAgICAgaW8/LmRpc2Nvbm5lY3QoKTsgY29uc3QgbGlzdCA9IFsuLi5yb290LnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLXJdOm5vdCguci1pbiknKV07IGlmIChzdGlsbCB8fCAhKCdJbnRlcnNlY3Rpb25PYnNlcnZlcicgaW4gd2luZG93KSkgeyBsaXN0LmZvckVhY2goc2hvdyk7IHJldHVybjsgfVxuICAgICAgaW8gPSBuZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoKGVzKSA9PiB7IGZvciAoY29uc3QgZSBvZiBlcykgaWYgKGUuaXNJbnRlcnNlY3RpbmcgfHwgZS5ib3VuZGluZ0NsaWVudFJlY3QuYm90dG9tIDwgMCkgeyBzaG93KGUudGFyZ2V0KTsgaW8udW5vYnNlcnZlKGUudGFyZ2V0KTsgfSB9LCB7IHJvb3RNYXJnaW46ICcwcHggMHB4IC0xMiUgMHB4JywgdGhyZXNob2xkOiAuMDEgfSk7IGxpc3QuZm9yRWFjaCgoZWwpID0+IGlvLm9ic2VydmUoZWwpKTtcbiAgICB9LFxuICB9O1xufVxuXG4vLyBwaW5uZWQgY2hhcHRlcnM6IC5vbiB3aGlsZSB0aGUgdGV4dCBzaG91bGQgc3RhbmQgc3RpbGwsIC5wYXN0IG9uY2UgdGhlIG5leHQgb25lIHRha2VzIG92ZXJcbmV4cG9ydCBmdW5jdGlvbiBtYWtlQ2hhcHRlcnMoKSB7XG4gIGxldCBsaXN0ID0gW10sIEggPSAxLCBuZWFyID0gLjc0LCBmbGlnaHQgPSAwLCBmbHkgPSBudWxsLCBmbHlUb3AgPSAwLCBmbHlPbiA9IGZhbHNlO1xuICBjb25zdCByZWZyZXNoID0gKHkpID0+IHsgSCA9IHdpbmRvdy5pbm5lckhlaWdodDsgbmVhciA9IHdpbmRvdy5pbm5lcldpZHRoIDwgODYxID8gLjgyIDogLjc0OyBjb25zdCBmID0gZmx5ID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignW2RhdGEtZmxpZ2h0XScpLCByMCA9IGY/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpOyBmbGlnaHQgPSBmID8gcjAuYm90dG9tICsgeSAtIEggOiAtMTsgZmx5VG9wID0gZiA/IHIwLnRvcCArIHkgOiAwOyBmb3IgKGNvbnN0IGMgb2YgbGlzdCkgeyBjb25zdCByID0gYy5lbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTsgYy50b3AgPSByLnRvcCArIHk7IGMuYm90dG9tID0gci5ib3R0b20gKyB5OyBjLnBpbiA9ICEhYy5zdGlja3kgJiYgZ2V0Q29tcHV0ZWRTdHlsZShjLnN0aWNreSkucG9zaXRpb24gPT09ICdzdGlja3knOyB9IH07XG4gIHJldHVybiB7XG4gICAgc2Nhbihyb290LCB5KSB7IGxpc3QgPSBbLi4ucm9vdC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1jaGFwdGVyXScpXS5tYXAoKGVsLCBpKSA9PiAoeyBlbCwgc3RpY2t5OiBlbC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1waW5dJyksIG9uOiBmYWxzZSwgcGFzdDogZmFsc2UsIGZpcnN0OiBpID09PSAwIH0pKTsgcmVmcmVzaCh5KTsgdGhpcy5mcmFtZSh5KTsgfSwgcmVmcmVzaCxcbiAgICBmcmFtZSh5KSB7IGlmIChmbHkpIHsgY29uc3QgcCA9ICh5IC0gZmx5VG9wKSAvIE1hdGgubWF4KDEsIGZsaWdodCAtIGZseVRvcCksIG9uID0gcCA+IC4zMjUgJiYgcCA8IC41MzU7IGlmIChvbiAhPT0gZmx5T24pIHsgZmx5T24gPSBvbjsgZmx5LmNsYXNzTGlzdC50b2dnbGUoJ29uJywgb24pOyB9IH0gZm9yIChjb25zdCBjIG9mIGxpc3QpIHsgY29uc3QgZnJvbSA9IGMuZmlyc3QgJiYgZmxpZ2h0ID4gMCAmJiBjLnBpbiA/IGZsaWdodCAtIEggKiAuMTQgOiBjLnRvcCAtIEggKiAoYy5waW4gPyAuMyA6IG5lYXIpLCBvbiA9IHkgPiBmcm9tICYmIHkgPCBjLmJvdHRvbSAtIEggKiAoYy5waW4gPyAuNjIgOiAuMSksIHBhc3QgPSB5ID49IGMuYm90dG9tIC0gSCAqIChjLnBpbiA/IC42MiA6IC4xKTsgaWYgKG9uICE9PSBjLm9uIHx8IHBhc3QgIT09IGMucGFzdCkgeyBjLm9uID0gb247IGMucGFzdCA9IHBhc3Q7IGMuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnb24nLCBvbik7IGMuZWwuY2xhc3NMaXN0LnRvZ2dsZSgncGFzdCcsIHBhc3QpOyBpZiAob24pIGMuZWwuY2xhc3NMaXN0LmFkZCgnc2VlbicpOyB9IH0gfSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VOYXYoeyBzdGlsbCB9KSB7XG4gIGNvbnN0IGJhciA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWJhcl0nKSwgbGlua3MgPSBbLi4uYmFyLnF1ZXJ5U2VsZWN0b3JBbGwoJ2FbaHJlZl0nKV07IGxldCBkYXJrID0gW10sIG1hcmtzID0gW10sIGxhc3QgPSAwLCB1cCA9IDAsIGhpZGRlbiA9IGZhbHNlLCBpc0RhcmsgPSBmYWxzZSwgY3VyID0gJyc7XG4gIGNvbnN0IHJlZnJlc2ggPSAoeSkgPT4geyBkYXJrID0gWy4uLmRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLWRhcmtdJyldLm1hcCgoZWwpID0+IHsgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpOyByZXR1cm4gW3IudG9wICsgeSwgci5ib3R0b20gKyB5XTsgfSk7IG1hcmtzID0gWy4uLmRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLW5hdl0nKV0ubWFwKChlbCkgPT4gW2VsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLnRvcCArIHksIGVsLmRhdGFzZXQubmF2XSk7IH07XG4gIGNvbnN0IG1hcmsgPSAoKSA9PiB7IGZvciAoY29uc3QgYSBvZiBsaW5rcykgeyBjb25zdCBhdCA9IGEuZ2V0QXR0cmlidXRlKCdocmVmJyksIHBhZ2UgPSBhdCA9PT0gbG9jYXRpb24ucGF0aG5hbWUgfHwgKGF0ID09PSAnL3dvcmsvJyAmJiBsb2NhdGlvbi5wYXRobmFtZS5zdGFydHNXaXRoKCcvd29yay8nKSksIGhlcmUgPSBwYWdlIHx8IChjdXIgJiYgYXQgPT09IGN1cik7IGhlcmUgPyBhLnNldEF0dHJpYnV0ZSgnYXJpYS1jdXJyZW50JywgcGFnZSA/ICdwYWdlJyA6ICd0cnVlJykgOiBhLnJlbW92ZUF0dHJpYnV0ZSgnYXJpYS1jdXJyZW50Jyk7IH0gfTtcbiAgYmFyLmFkZEV2ZW50TGlzdGVuZXIoJ2ZvY3VzaW4nLCAoZSkgPT4geyBpZiAoZS50YXJnZXQubWF0Y2hlcygnOmZvY3VzLXZpc2libGUnKSkgeyBoaWRkZW4gPSBmYWxzZTsgdXAgPSAwOyBiYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7IH0gfSk7ICAgICAgLy8gbmV2ZXIgYSBmb2N1c2VkIGxpbmsgb3V0c2lkZSB0aGUgc2NyZWVuXG4gIHJldHVybiB7XG4gICAgcmVmcmVzaCwgbWFyaywgc2hvdygpIHsgaGlkZGVuID0gZmFsc2U7IHVwID0gMDsgYmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpOyB9LFxuICAgIGZyYW1lKHksIEgpIHtcbiAgICAgIGNvbnN0IGQgPSB5IC0gbGFzdDsgbGFzdCA9IHk7IGlmIChNYXRoLmFicyhkKSA8IDMwMCkgeyB1cCA9IGQgPCAwID8gdXAgLSBkIDogMDsgY29uc3QgaCA9IHkgPiBIICogLjggJiYgZCA+IDAgPyB0cnVlIDogdXAgPiA2MCB8fCB5IDwgSCAqIC41ID8gZmFsc2UgOiBoaWRkZW47IGlmIChoICE9PSBoaWRkZW4gJiYgIWJhci5jb250YWlucyhkb2N1bWVudC5hY3RpdmVFbGVtZW50KSkgeyBoaWRkZW4gPSBoOyBiYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaCAmJiAhc3RpbGwpOyB9IH0gZWxzZSB7IGhpZGRlbiA9IGZhbHNlOyBiYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7IH1cbiAgICAgIGJhci5jbGFzc0xpc3QudG9nZ2xlKCdvZmYtdG9wJywgeSA+IDI0KTsgY29uc3QgayA9IGRhcmsuc29tZSgoW2EsIGJdKSA9PiB5ICsgMzQgPiBhICYmIHkgKyAzNCA8IGIpOyBpZiAoayAhPT0gaXNEYXJrKSB7IGlzRGFyayA9IGs7IGJhci5jbGFzc0xpc3QudG9nZ2xlKCdvbi1kYXJrJywgayk7IH1cbiAgICAgIGxldCBjID0gJyc7IGZvciAoY29uc3QgW3QsIGhdIG9mIG1hcmtzKSBpZiAoeSArIEggKiAuNCA+IHQpIGMgPSBoOyBpZiAoYyAhPT0gY3VyKSB7IGN1ciA9IGM7IG1hcmsoKTsgfVxuICAgIH0sXG4gIH07XG59XG4iLCAiLy8gSW50ZXJhY3RpdmUgcGFydHMgbG9hZCBvbmx5IHdoZW4gdGhleSBjb21lIG5lYXIgdGhlIHNjcmVlbi4gRWFjaCBvbmUgZ2V0cyBpdHMgZWxlbWVudCBhbmQgbWF5IHJldHVybiBhIGNsZWFuLXVwIGZ1bmN0aW9uLlxuY29uc3QgbG9hZCA9IHsgcmlzazogKCkgPT4gaW1wb3J0KCcuL3Jpc2suanMnKSwgdHJhY2U6ICgpID0+IGltcG9ydCgnLi90cmFjZS5qcycpLCB3YWxsOiAoKSA9PiBpbXBvcnQoJy4vd2FsbC5qcycpLCBjbGVhbjogKCkgPT4gaW1wb3J0KCcuL2NsZWFuLmpzJyksIGNvbXBhcmU6ICgpID0+IGltcG9ydCgnLi9jb21wYXJlLmpzJyksIHN1bW1lcnM6ICgpID0+IGltcG9ydCgnLi9zdW1tZXJzLmpzJyksIHR1cm46ICgpID0+IGltcG9ydCgnLi90dXJuLmpzJyksIG1vbnRoczogKCkgPT4gaW1wb3J0KCcuL21vbnRocy5qcycpLCBob3ZlcjogKCkgPT4gaW1wb3J0KCcuL2hvdmVyLmpzJyksIHNraWxsczogKCkgPT4gaW1wb3J0KCcuL3NraWxscy5qcycpLCB2aWV3ZXI6ICgpID0+IGltcG9ydCgnLi92aWV3ZXIuanMnKSwgc2hlZXRzOiAoKSA9PiBpbXBvcnQoJy4vc2hlZXRzLmpzJykgfTtcbmV4cG9ydCBmdW5jdGlvbiBtYWtlUGFydHMoY3R4KSB7XG4gIGxldCB1bmRvID0gW10sIGlvID0gbnVsbCwgZ2VuID0gMDtcbiAgcmV0dXJuIHtcbiAgICBzY2FuKHJvb3QpIHtcbiAgICAgIGNvbnN0IGcgPSArK2dlbjsgdW5kby5mb3JFYWNoKChmKSA9PiBmICYmIGYoKSk7IHVuZG8gPSBbXTsgaW8/LmRpc2Nvbm5lY3QoKTsgY29uc3QgbGlzdCA9IFsuLi5yb290LnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLXBhcnRdJyldO1xuICAgICAgY29uc3Qgc3RhcnQgPSBhc3luYyAoZWwpID0+IHsgY29uc3QgbmFtZSA9IGVsLmRhdGFzZXQucGFydDsgdHJ5IHsgY29uc3QgbSA9IGF3YWl0IGxvYWRbbmFtZV0oKTsgaWYgKGcgIT09IGdlbikgcmV0dXJuOyBjb25zdCBmID0gYXdhaXQgbS5kZWZhdWx0KGVsLCBjdHgpOyBpZiAodHlwZW9mIGYgPT09ICdmdW5jdGlvbicpIGcgPT09IGdlbiA/IHVuZG8ucHVzaChmKSA6IGYoKTsgZWwuZGF0YXNldC5saXZlID0gJyc7IH0gY2F0Y2ggKGUpIHsgY29uc29sZS5lcnJvcihuYW1lLCBlKTsgfSB9O1xuICAgICAgaW8gPSBuZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoKGVzKSA9PiB7IGZvciAoY29uc3QgZSBvZiBlcykgaWYgKGUuaXNJbnRlcnNlY3RpbmcpIHsgaW8udW5vYnNlcnZlKGUudGFyZ2V0KTsgc3RhcnQoZS50YXJnZXQpOyB9IH0sIHsgcm9vdE1hcmdpbjogJzcwMHB4IDBweCcgfSk7IGxpc3QuZm9yRWFjaCgoZWwpID0+IGlvLm9ic2VydmUoZWwpKTtcbiAgICB9LFxuICB9O1xufVxuIiwgIi8vIFBpY3R1cmVzIGFuZCBjZXJ0aWZpY2F0ZXMgaW4gZnVsbCBzaXplLiBXaXRob3V0IHRoaXMgZmlsZSB0aGUgbGlua3Mgc2ltcGx5IG9wZW4gdGhlIHBpY3R1cmUuXG5leHBvcnQgZnVuY3Rpb24gbWFrZVpvb20oeyBzdGlsbCwgbGVuaXMgfSkge1xuICBjb25zdCBib3ggPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCdkaWFsb2dbZGF0YS16b29tYm94XScpOyBpZiAoIWJveCkgcmV0dXJuOyBjb25zdCBmaWcgPSBib3gucXVlcnlTZWxlY3RvcignZmlndXJlJyksIGNhcCA9IGJveC5xdWVyeVNlbGVjdG9yKCdmaWdjYXB0aW9uJyksIFtwcmV2LCBuZXh0XSA9IGJveC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1nb10nKTsgbGV0IGxpc3QgPSBbXSwgYXQgPSAwLCBmcm9tID0gbnVsbDtcbiAgY29uc3Qgc2hvdyA9IChpKSA9PiB7IGF0ID0gKGkgKyBsaXN0Lmxlbmd0aCkgJSBsaXN0Lmxlbmd0aDsgY29uc3QgYSA9IGxpc3RbYXRdLCBvbGQgPSBmaWcucXVlcnlTZWxlY3RvcignaW1nJyksIG0gPSBuZXcgSW1hZ2UoKTsgbS5hbHQgPSBhLnF1ZXJ5U2VsZWN0b3IoJ2ltZycpPy5hbHQgfHwgYS5kYXRhc2V0LmNhcCB8fCAnJzsgbS53aWR0aCA9ICthLmRhdGFzZXQudzsgbS5oZWlnaHQgPSArYS5kYXRhc2V0Lmg7IG0uc3JjID0gYS5ocmVmOyBtLmNsYXNzTmFtZSA9ICd6b29tLWltZyc7IG9sZCA/IG9sZC5yZXBsYWNlV2l0aChtKSA6IGZpZy5wcmVwZW5kKG0pOyBjYXAudGV4dENvbnRlbnQgPSBhLmRhdGFzZXQuY2FwIHx8ICcnOyB9O1xuICBjb25zdCBtb3JwaCA9IChlbCwgaW1nLCBmKSA9PiB7IGlmIChzdGlsbCB8fCAhZG9jdW1lbnQuc3RhcnRWaWV3VHJhbnNpdGlvbiB8fCAhZWwpIHJldHVybiBmKCk7IGVsLnN0eWxlLnZpZXdUcmFuc2l0aW9uTmFtZSA9ICd6b29tZWQnOyBjb25zdCB0ID0gZG9jdW1lbnQuc3RhcnRWaWV3VHJhbnNpdGlvbigoKSA9PiB7IGVsLnN0eWxlLnZpZXdUcmFuc2l0aW9uTmFtZSA9ICcnOyBmKCk7IGNvbnN0IG0gPSBpbWcoKTsgaWYgKG0pIG0uc3R5bGUudmlld1RyYW5zaXRpb25OYW1lID0gJ3pvb21lZCc7IH0pOyB0LmZpbmlzaGVkLmZpbmFsbHkoKCkgPT4geyBjb25zdCBtID0gaW1nKCk7IGlmIChtKSBtLnN0eWxlLnZpZXdUcmFuc2l0aW9uTmFtZSA9ICcnOyB9KTsgfTtcbiAgY29uc3QgdGh1bWIgPSAoKSA9PiB7IGNvbnN0IG0gPSBsaXN0W2F0XT8ucXVlcnlTZWxlY3RvcignaW1nJyksIHIgPSBtPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTsgcmV0dXJuIG0gJiYgci5ib3R0b20gPiAwICYmIHIudG9wIDwgaW5uZXJIZWlnaHQgPyBtIDogbnVsbDsgfTtcbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgIGlmIChlLmJ1dHRvbiB8fCBlLm1ldGFLZXkgfHwgZS5jdHJsS2V5IHx8IGUuc2hpZnRLZXkpIHJldHVybjsgY29uc3QgYSA9IGUudGFyZ2V0LmNsb3Nlc3QoJ2FbZGF0YS16b29tXScpOyBpZiAoIWEpIHJldHVybjsgZS5wcmV2ZW50RGVmYXVsdCgpOyBlLnN0b3BQcm9wYWdhdGlvbigpOyBmcm9tID0gYTsgbGlzdCA9IGEuZGF0YXNldC56b29tID8gWy4uLmRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoYGFbZGF0YS16b29tPVwiJHthLmRhdGFzZXQuem9vbX1cIl1gKV0uZmlsdGVyKCh4KSA9PiB4Lm9mZnNldFBhcmVudCkgOiBbYV07IHByZXYuaGlkZGVuID0gbmV4dC5oaWRkZW4gPSBsaXN0Lmxlbmd0aCA8IDI7XG4gICAgbW9ycGgoYS5xdWVyeVNlbGVjdG9yKCdpbWcnKSwgKCkgPT4gZmlnLnF1ZXJ5U2VsZWN0b3IoJ2ltZycpLCAoKSA9PiB7IHNob3cobGlzdC5pbmRleE9mKGEpKTsgYm94LnNob3dNb2RhbCgpOyBsZW5pcz8uc3RvcCgpOyB9KTtcbiAgfSwgdHJ1ZSk7XG4gIGNvbnN0IGNsb3NlID0gKCkgPT4geyBjb25zdCB0ID0gdGh1bWIoKSwgbSA9IGZpZy5xdWVyeVNlbGVjdG9yKCdpbWcnKTsgaWYgKHN0aWxsIHx8ICFkb2N1bWVudC5zdGFydFZpZXdUcmFuc2l0aW9uIHx8ICF0IHx8ICFtKSB7IGJveC5jbG9zZSgpOyByZXR1cm47IH0gbS5zdHlsZS52aWV3VHJhbnNpdGlvbk5hbWUgPSAnem9vbWVkJzsgY29uc3QgdiA9IGRvY3VtZW50LnN0YXJ0Vmlld1RyYW5zaXRpb24oKCkgPT4geyBtLnN0eWxlLnZpZXdUcmFuc2l0aW9uTmFtZSA9ICcnOyB0LnN0eWxlLnZpZXdUcmFuc2l0aW9uTmFtZSA9ICd6b29tZWQnOyBib3guY2xvc2UoKTsgfSk7IHYuZmluaXNoZWQuZmluYWxseSgoKSA9PiB7IHQuc3R5bGUudmlld1RyYW5zaXRpb25OYW1lID0gJyc7IH0pOyB9O1xuICBib3guYWRkRXZlbnRMaXN0ZW5lcignY2FuY2VsJywgKGUpID0+IHsgZS5wcmV2ZW50RGVmYXVsdCgpOyBjbG9zZSgpOyB9KTsgYm94LmFkZEV2ZW50TGlzdGVuZXIoJ2Nsb3NlJywgKCkgPT4geyBsZW5pcz8uc3RhcnQoKTsgKGxpc3RbYXRdIHx8IGZyb20pPy5mb2N1cyh7IHByZXZlbnRTY3JvbGw6IHRydWUgfSk7IH0pOyBib3guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4geyBpZiAoIWUudGFyZ2V0LmNsb3Nlc3QoJ2J1dHRvbiwgZmlnY2FwdGlvbiwgaW1nJykpIGNsb3NlKCk7IH0pOyBib3gucXVlcnlTZWxlY3RvcignW2RhdGEtY2xvc2VdJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZSk7XG4gIHByZXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzaG93KGF0IC0gMSkpOyBuZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2hvdyhhdCArIDEpKTsgYm94LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4geyBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnICYmIGxpc3QubGVuZ3RoID4gMSkgc2hvdyhhdCAtIDEpOyBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyAmJiBsaXN0Lmxlbmd0aCA+IDEpIHNob3coYXQgKyAxKTsgfSk7XG59XG4iLCAiLy8gU3RhcnQgb2YgdGhlIHNpdGU6IG9uZSBjYW52YXMgdGhhdCBzdGF5cywgb25lIGxvb3AgdGhhdCBkcmF3cyBpdCwgYW5kIHBhZ2UgY2hhbmdlcyB3aXRob3V0IGEgcmVsb2FkLlxuaW1wb3J0IExlbmlzIGZyb20gJ2xlbmlzJztcbmltcG9ydCB7IG1ha2VTdGFnZSB9IGZyb20gJy4vZ2wvc3RhZ2UuanMnO1xuaW1wb3J0IHsgbWFrZURpcmVjdG9yIH0gZnJvbSAnLi9nbC9kaXJlY3Rvci5qcyc7XG5pbXBvcnQgeyBtYWtlUm91dGVyIH0gZnJvbSAnLi9yb3V0ZXIuanMnO1xuaW1wb3J0IHsgbWFrZVJldmVhbHMsIG1ha2VDaGFwdGVycywgbWFrZU5hdiB9IGZyb20gJy4vcmV2ZWFsLmpzJztcbmltcG9ydCB7IG1ha2VQYXJ0cyB9IGZyb20gJy4vcGFydHMvaW5kZXguanMnO1xuaW1wb3J0IHsgbWFrZVpvb20gfSBmcm9tICcuL3pvb20uanMnO1xuXG5jb25zdCBodG1sID0gZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LCBib2R5ID0gZG9jdW1lbnQuYm9keSwgc3RpbGwgPSBodG1sLmNsYXNzTGlzdC5jb250YWlucygnc3RpbGwnKSwgdG91Y2ggPSBtYXRjaE1lZGlhKCcoaG92ZXI6IG5vbmUpJykubWF0Y2hlcywgc21hbGwgPSBNYXRoLm1pbihpbm5lcldpZHRoLCBzY3JlZW4ud2lkdGgpIDwgNzYwIHx8ICh0b3VjaCAmJiBNYXRoLm1pbihzY3JlZW4ud2lkdGgsIHNjcmVlbi5oZWlnaHQpIDwgNTAwKSwgd2FpdCA9IChtcykgPT4gbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgbXMpKSwgZnJhbWUgPSAoKSA9PiBuZXcgUHJvbWlzZSgocikgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHIoKSkpO1xuY29uc3QgbGVuaXMgPSBzdGlsbCA/IG51bGwgOiBuZXcgTGVuaXMoeyBsZXJwOiAuMTE1LCB3aGVlbE11bHRpcGxpZXI6IDEsIHRvdWNoTXVsdGlwbGllcjogMS40LCBhdXRvUmFmOiBmYWxzZSB9KSwgWSA9ICgpID0+IChsZW5pcyA/IGxlbmlzLmFuaW1hdGVkU2Nyb2xsIDogd2luZG93LnNjcm9sbFkpLCBXID0gKCkgPT4gaHRtbC5jbGllbnRXaWR0aCwgSCA9ICgpID0+IHdpbmRvdy5pbm5lckhlaWdodDtcblxuLy8gLS0tLS0tLS0tLSB0aGUgZHJhd2luZyBzdXJmYWNlLiBXaXRob3V0IFdlYkdMMiwgb3IgaW4gdGhlIHN0aWxsIHZlcnNpb24sIGV2ZXJ5IHBpY3R1cmUgaXMgYSBwcmVwYXJlZCBzdGlsbCBpbnN0ZWFkXG5jb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UnKSwgc3VyZmFjZSA9ICgpID0+IHsgdHJ5IHsgcmV0dXJuIG1ha2VTdGFnZShjYW52YXMsIHsgYmFzZTogJy9kYXRhLycsIGxpdGU6IHNtYWxsLCBkcHI6IHNtYWxsID8gMiA6IDEuNzUgfSk7IH0gY2F0Y2ggeyByZXR1cm4gbnVsbDsgfSB9LCBzdGFnZSA9IHN0aWxsID8gbnVsbCA6IHN1cmZhY2UoKSwgZGlyZWN0b3IgPSBzdGFnZSA/IG1ha2VEaXJlY3RvcihzdGFnZSwgeyBvbkJyb2tlbjogKCkgPT4gc3RhbmQoZGlyZWN0b3IuYnJva2VuKSB9KSA6IG51bGw7XG4vLyBvbmx5OiBwdXQgdGhlIHN0aWxsIHBpY3R1cmVzIGluIGZvciB0aGVzZSBkYXRhIHNldHMsIGV2ZXJ5dGhpbmcgZWxzZSBrZWVwcyBpdHMgbW92aW5nIG9uZS4gQSBwaWN0dXJlIGluc2lkZSA8bm9zY3JpcHQ+IGRvZXMgbm90IGNvdW50LCBpdCBpcyBub3Qgc2hvd25cbmNvbnN0IHN0YW5kID0gKG9ubHkpID0+IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLXN0aWxsXScpLmZvckVhY2goKHMpID0+IHsgaWYgKG9ubHkpIHsgaWYgKCFvbmx5Lmhhcygocy5kYXRhc2V0LnNjZW5lIHx8IHMuZGF0YXNldC5wZWVrRm9yIHx8ICcnKS5zcGxpdCgnOicpWzBdKSkgcmV0dXJuOyBzLmNsYXNzTGlzdC5hZGQoJ3N0YW5kJyk7IH0gaWYgKCFzLnF1ZXJ5U2VsZWN0b3IoJzpzY29wZSA+IHBpY3R1cmUnKSkgcy5pbnNlcnRBZGphY2VudEhUTUwoJ2JlZm9yZWVuZCcsIHMuZGF0YXNldC5zdGlsbCk7IH0pLCBwbGFpbiA9ICgpID0+IHsgaHRtbC5jbGFzc0xpc3QuYWRkKCdub2dsJyk7IHN0YW5kKCk7IH07XG5sZXQgZGVhZCA9IGZhbHNlOyBjb25zdCBkcmF3biA9ICh0LCB5KSA9PiB7IGlmICghZGlyZWN0b3IgfHwgZGVhZCkgcmV0dXJuIGZhbHNlOyB0cnkgeyByZXR1cm4gZGlyZWN0b3IuZnJhbWUodCwgeSk7IH0gY2F0Y2ggKGUpIHsgZGVhZCA9IHRydWU7IGNvbnNvbGUud2FybignZHJhd2luZyBzdG9wcGVkLCBzdGlsbCBwaWN0dXJlcyBpbnN0ZWFkJywgZSk7IHBsYWluKCk7IHJldHVybiBmYWxzZTsgfSB9O1xuaWYgKCFzdGFnZSkgcGxhaW4oKTsgZWxzZSBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignc3RhZ2UtbG9zdCcsIHBsYWluLCB7IG9uY2U6IHRydWUgfSk7XG5cbmNvbnN0IHJldmVhbHMgPSBtYWtlUmV2ZWFscyh7IHN0aWxsIH0pLCBjaGFwdGVycyA9IG1ha2VDaGFwdGVycygpLCBuYXYgPSBtYWtlTmF2KHsgc3RpbGwgfSksIHBhcnRzID0gbWFrZVBhcnRzKHsgZGlyZWN0b3IsIHN0aWxsLCBsZW5pcywgc21hbGwsIHRvdWNoIH0pOyBtYWtlWm9vbSh7IHN0aWxsLCBsZW5pcyB9KTtcbmxldCBzbG93ID0gMCwgc2VlbiA9IDAsIGJlZm9yZSA9IDAsIGxldmVsID0gMCwgZmlyc3QgPSAwLCBzZXR0bGVkID0gZmFsc2U7IGNvbnN0IHN0ZXBzID0gc21hbGwgPyBbWzIsIDFdLCBbMS42LCAxXSwgWzEuMywgLjhdLCBbMSwgLjZdXSA6IFtbMS43NSwgMV0sIFsxLjM1LCAxXSwgWzEuMTUsIC43Ml0sIFsxLCAuNV1dLCBzaGFycCA9ICgpID0+IE1hdGgubWluKGRldmljZVBpeGVsUmF0aW8gfHwgMSwgc3RlcHNbbGV2ZWxdWzBdKTtcbmNvbnN0IG1lYXN1cmUgPSAoKSA9PiB7IGNvbnN0IHkgPSBZKCk7IGlmIChzdGFnZSkgeyBzdGFnZS5yZXNpemUoVygpLCBIKCksIHNoYXJwKCkpOyBkaXJlY3Rvci5yZWZyZXNoKHkpOyB9IGNoYXB0ZXJzLnJlZnJlc2goeSk7IG5hdi5yZWZyZXNoKHkpOyB9O1xuZnVuY3Rpb24gYmVnaW4ocm9vdCkgeyBodG1sLmNsYXNzTGlzdC5yZW1vdmUoJ21lbnUtb3BlbicpOyBkaXJlY3Rvcj8uc2Nhbihib2R5KTsgaWYgKGh0bWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdub2dsJykpIHBsYWluKCk7IGVsc2UgaWYgKGRpcmVjdG9yPy5icm9rZW4uc2l6ZSkgc3RhbmQoZGlyZWN0b3IuYnJva2VuKTsgY2hhcHRlcnMuc2Nhbihyb290LCBZKCkpOyBuYXYucmVmcmVzaChZKCkpOyBuYXYubWFyaygpOyByZXZlYWxzLnNjYW4oYm9keSk7IHBhcnRzLnNjYW4ocm9vdCk7IGxlbmlzPy5yZXNpemUoKTsgZHJhZ3Mocm9vdCk7IHBlZWtzKHJvb3QpOyB9XG5cbi8vIC0tLS0tLS0tLS0gb25lIGxvb3AuIElmIGRyYXdpbmcgdHVybnMgb3V0IHNsb3cgb24gdGhpcyBtYWNoaW5lLCBmaXJzdCB0aGUgc2hhcnBuZXNzIGFuZCB0aGVuIHRoZSBudW1iZXIgb2YgcG9pbnRzIGdvZXMgZG93bi5cbi8vIFdoZW4gZXZlbiB0aGF0IGRvZXMgbm90IG1ha2UgaXQgZmFzdGVyIChhIHBob25lIGluIGJhdHRlcnkgbW9kZSBzaG93cyAzMCBwaWN0dXJlcyBhIHNlY29uZCwgd2hhdGV2ZXIgaXMgZHJhd24pLCBmdWxsIHF1YWxpdHkgY29tZXMgYmFja1xuY29uc3QgcXVhbGl0eSA9IChuKSA9PiB7IGxldmVsID0gbjsgc3RhZ2Uuc2V0U2hhcmUoc3RlcHNbbl1bMV0pOyBzdGFnZS5yZXNpemUoVygpLCBIKCksIHNoYXJwKCkpOyB9O1xuZnVuY3Rpb24gbG9vcChtcykge1xuICBsZW5pcz8ucmFmKG1zKTsgY29uc3QgeSA9IFkoKTsgY29uc3QgZHJldyA9IGRyYXduKG1zIC8gMTAwMCwgeSk7IGNoYXB0ZXJzLmZyYW1lKHkpOyBuYXYuZnJhbWUoeSwgSCgpKTtcbiAgaWYgKGRyZXcgJiYgIWRvY3VtZW50LmhpZGRlbikgeyBjb25zdCBkID0gbXMgLSBiZWZvcmU7IGlmIChkIDwgMTIwKSB7IHNlZW4rKzsgc2xvdyArPSBkOyB9IGlmIChzZWVuID09PSA1MCkgeyBjb25zdCBhdmcgPSBzbG93IC8gNTA7IHNlZW4gPSBzbG93ID0gMDsgaWYgKCFzZXR0bGVkICYmIGF2ZyA+IDIxKSB7IGlmIChsZXZlbCA8IHN0ZXBzLmxlbmd0aCAtIDEpIHsgaWYgKCFsZXZlbCkgZmlyc3QgPSBhdmc7IHF1YWxpdHkobGV2ZWwgKyAxKTsgfSBlbHNlIHsgc2V0dGxlZCA9IHRydWU7IGlmIChhdmcgPiBmaXJzdCAqIC44NSkgcXVhbGl0eSgwKTsgfSB9IH0gfSBiZWZvcmUgPSBtczsgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxubGV0IHJzID0gMCwgd2lkZSA9IGlubmVyV2lkdGg7IGFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHsgY29uc3QgYmFycyA9IHRvdWNoICYmIGlubmVyV2lkdGggPT09IHdpZGU7IHdpZGUgPSBpbm5lcldpZHRoOyBjbGVhclRpbWVvdXQocnMpOyBycyA9IHNldFRpbWVvdXQobWVhc3VyZSwgYmFycyA/IDM1MCA6IDkwKTsgfSk7IG5ldyBSZXNpemVPYnNlcnZlcigoKSA9PiB7IGNsZWFyVGltZW91dChycyk7IHJzID0gc2V0VGltZW91dChtZWFzdXJlLCA2MCk7IH0pLm9ic2VydmUoYm9keSk7XG5pZiAoZGlyZWN0b3IgJiYgIXRvdWNoKSB7IGFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IGRpcmVjdG9yLnBvaW50ZXIoZS5jbGllbnRYLCBlLmNsaWVudFksIHRydWUpLCB7IHBhc3NpdmU6IHRydWUgfSk7IGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IGRpcmVjdG9yLnBvaW50ZXIoaW5uZXJXaWR0aCAvIDIsIGlubmVySGVpZ2h0IC8gMiwgZmFsc2UpKTsgfVxuXG4vLyAtLS0tLS0tLS0tIHR1cm4gYSBwaWN0dXJlIGJ5IGhhbmQsIG9yIGNhbGwgYW5vdGhlciBvbmUgYnkgcG9pbnRpbmcgYXQgaXRzIG5hbWVcbmZ1bmN0aW9uIGRyYWdzKHJvb3QpIHsgaWYgKCFkaXJlY3RvcikgcmV0dXJuOyByb290LnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLWRyYWddJykuZm9yRWFjaCgoZWwpID0+IHsgbGV0IG9uID0gZmFsc2UsIHggPSAwLCB5ID0gMDsgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4geyBpZiAoZS5idXR0b24gfHwgZS50YXJnZXQuY2xvc2VzdCgnYSwgYnV0dG9uLCBpbnB1dCcpKSByZXR1cm47IG9uID0gdHJ1ZTsgeCA9IGUuY2xpZW50WDsgeSA9IGUuY2xpZW50WTsgZWwuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpOyBlbC5jbGFzc0xpc3QuYWRkKCdoZWxkJyk7IH0pOyBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7IGlmICghb24pIHJldHVybjsgZGlyZWN0b3IuZHJhZyhlLmNsaWVudFggLSB4LCB0b3VjaCA/IDAgOiBlLmNsaWVudFkgLSB5KTsgeCA9IGUuY2xpZW50WDsgeSA9IGUuY2xpZW50WTsgfSk7IGZvciAoY29uc3QgayBvZiBbJ3BvaW50ZXJ1cCcsICdwb2ludGVyY2FuY2VsJ10pIGVsLmFkZEV2ZW50TGlzdGVuZXIoaywgKCkgPT4geyBpZiAoIW9uKSByZXR1cm47IG9uID0gZmFsc2U7IGRpcmVjdG9yLmRyb3AoKTsgZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGVsZCcpOyB9KTsgfSk7IH1cbmZ1bmN0aW9uIHBlZWtzKHJvb3QpIHsgY29uc3Qgc2xvdCA9IHJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtcGVlay1zbG90XScpOyBpZiAoIXNsb3QpIHJldHVybjsgY29uc3QgaXRlbXMgPSBbLi4ucm9vdC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1wZWVrXScpXSwgcGljayA9IChhKSA9PiB7IGlmIChhLmNsYXNzTGlzdC5jb250YWlucygnaXMnKSkgcmV0dXJuOyBpdGVtcy5mb3JFYWNoKChpKSA9PiBpLmNsYXNzTGlzdC50b2dnbGUoJ2lzJywgaSA9PT0gYSkpOyBzbG90LmRhdGFzZXQubm93ID0gYS5kYXRhc2V0LnBlZWs7IGNvbnN0IHMgPSBzbG90LmNsb3Nlc3QoJ1tkYXRhLXBlZWstZGFya10nKTsgaWYgKHMpIHsgcy50b2dnbGVBdHRyaWJ1dGUoJ2RhdGEtZGFyaycsIHMuZGF0YXNldC5wZWVrRGFyayA9PT0gYS5kYXRhc2V0LnBlZWspOyBuYXYucmVmcmVzaChZKCkpOyB9IGRpcmVjdG9yPy5wZWVrKGEuZGF0YXNldC5wZWVrLCBzbG90KTsgcm9vdC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1wZWVrLWZvcl0nKS5mb3JFYWNoKChjKSA9PiBjLmNsYXNzTGlzdC50b2dnbGUoJ2lzJywgYy5kYXRhc2V0LnBlZWtGb3IgPT09IGEuZGF0YXNldC5wZWVrKSk7IH07IGl0ZW1zLmZvckVhY2goKGEpID0+IHsgYS5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZW50ZXInLCAoZSkgPT4geyBpZiAoZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykgcGljayhhKTsgfSk7IGEuYWRkRXZlbnRMaXN0ZW5lcignZm9jdXMnLCAoKSA9PiBwaWNrKGEpKTsgfSk7IGlmIChpdGVtc1swXSkgcGljayhpdGVtc1swXSk7IGNvbnN0IGxpc3QgPSBpdGVtc1swXT8uY2xvc2VzdCgndWwnKTsgaWYgKGxpc3QgJiYgbGlzdC5zY3JvbGxXaWR0aCA+IGxpc3QuY2xpZW50V2lkdGggKyA0MCkgeyBjb25zdCBpbyA9IG5ldyBJbnRlcnNlY3Rpb25PYnNlcnZlcigoZXMpID0+IHsgZm9yIChjb25zdCBlIG9mIGVzKSBpZiAoZS5pc0ludGVyc2VjdGluZykgcGljayhlLnRhcmdldC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1wZWVrXScpKTsgfSwgeyByb290OiBsaXN0LCB0aHJlc2hvbGQ6IC42MiB9KTsgaXRlbXMuZm9yRWFjaCgoaSkgPT4gaW8ub2JzZXJ2ZShpLmNsb3Nlc3QoJ2xpJykpKTsgfSB9XG5cbi8vIC0tLS0tLS0tLS0gcGFnZSBjaGFuZ2VzXG5jb25zdCB0YXJnZXQgPSAoaGFzaCkgPT4geyB0cnkgeyByZXR1cm4gaGFzaCAmJiBoYXNoLmxlbmd0aCA+IDEgPyBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChkZWNvZGVVUklDb21wb25lbnQoaGFzaC5zbGljZSgxKSkpIDogbnVsbDsgfSBjYXRjaCB7IHJldHVybiBudWxsOyB9IH07XG5jb25zdCBqdW1wID0gKHRvLCBzb2Z0KSA9PiB7IGlmICh0eXBlb2YgdG8gPT09ICdzdHJpbmcnKSB7IGNvbnN0IGVsID0gdGFyZ2V0KHRvKTsgdG8gPSBlbCA/IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLnRvcCArIFkoKSAtIChwYXJzZUZsb2F0KGdldENvbXB1dGVkU3R5bGUoZWwpLnNjcm9sbE1hcmdpblRvcCkgfHwgMCkgOiAwOyB9IGlmIChsZW5pcykgbGVuaXMuc2Nyb2xsVG8odG8sIHNvZnQgPyB7IGR1cmF0aW9uOiBNYXRoLm1pbigxLjYsIC43ICsgTWF0aC5hYnModG8gLSBZKCkpIC8gOTAwMCksIGxvY2s6IHRydWUgfSA6IHsgaW1tZWRpYXRlOiB0cnVlLCBmb3JjZTogdHJ1ZSB9KTsgZWxzZSB3aW5kb3cuc2Nyb2xsVG8oMCwgdG8pOyB9O1xuY29uc3Qgc2h1dCA9ICgpID0+IHsgaHRtbC5jbGFzc0xpc3QucmVtb3ZlKCdtZW51LW9wZW4nKTsgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtbWVudV0nKS5mb3JFYWNoKCh4KSA9PiB4LnNldEF0dHJpYnV0ZSgnYXJpYS1leHBhbmRlZCcsICdmYWxzZScpKTsgbGVuaXM/LnN0YXJ0KCk7IH07XG4vLyB0aGUgb2xkIHBpY3R1cmUgc3RheXMgdW50aWwgdGhlIGRhdGEgb2YgdGhlIG5ldyBvbmUgaXMgaGVyZSAoYXQgbW9zdCAxLjIgcyksIHNvIHRoZSBzdGFnZSBpcyBuZXZlciBlbXB0eSBpbiBiZXR3ZWVuXG5sZXQgdHVybiA9IDA7IGNvbnN0IGZseSA9ICgpID0+IHsgaWYgKCFkaXJlY3RvcikgcmV0dXJuOyBjb25zdCBuID0gKyt0dXJuLCBnbyA9ICgpID0+IHsgaWYgKG4gPT09IHR1cm4pIGRpcmVjdG9yLnJlbGVhc2UoMTA1MCk7IH0sIG5hbWUgPSBkaXJlY3Rvci5uZWFyZXN0OyBuYW1lICYmICFzdGFnZS5jbG91ZC5oYXMobmFtZSkgPyBQcm9taXNlLnJhY2UoW2RpcmVjdG9yLndhbnQobmFtZSksIHdhaXQoMTIwMCldKS50aGVuKGdvKSA6IGdvKCk7IH0sIGNsb3NlQWxsID0gKCkgPT4gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnZGlhbG9nW29wZW5dJykuZm9yRWFjaCgoZCkgPT4gZC5jbG9zZSgpKTtcbm1hdGNoTWVkaWEoJyhtaW4td2lkdGg6IDg2MXB4KScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsIHNodXQpO1xuY29uc3Qgcm91dGVyID0gbWFrZVJvdXRlcih7XG4gIHdhcm06IChwYWdlKSA9PiB7IGNvbnN0IG0gPSBkaXJlY3RvciAmJiBwYWdlLm1hdGNoKC9kYXRhLSg/OnNjZW5lfHBlZWspPVwiKFtcXHc6XSspXCIvKTsgaWYgKG0pIGRpcmVjdG9yLndhbnQobVsxXSk7IH0sXG4gIHk6IFksIHNjcm9sbFRvOiAodG8pID0+IHsgY2xvc2VBbGwoKTsgc2h1dCgpOyBqdW1wKHRvIHx8IDAsIHR5cGVvZiB0byA9PT0gJ3N0cmluZycpOyBpZiAodHlwZW9mIHRvID09PSAnc3RyaW5nJykgeyBjb25zdCBlbCA9IHRhcmdldCh0byk7IGlmIChlbCkgeyBlbC50YWJJbmRleCA9IC0xOyBlbC5mb2N1cyh7IHByZXZlbnRTY3JvbGw6IHRydWUgfSk7IH0gZGlzcGF0Y2hFdmVudChuZXcgRXZlbnQoJ3BsYWNlJykpOyB9IH0sXG4gIGFzeW5jIGxlYXZlKCkgeyB0dXJuKys7IGNsb3NlQWxsKCk7IGRpcmVjdG9yPy5ob2xkKCk7IGh0bWwuY2xhc3NMaXN0LmFkZCgnYXdheScpOyBsZW5pcz8uc3RvcCgpOyBhd2FpdCB3YWl0KHN0aWxsID8gMCA6IDIzMCk7IH0sXG4gIGFzeW5jIGVudGVyKHsgaGFzaCwgdG9wIH0pIHtcbiAgICBodG1sLmNsYXNzTGlzdC5hZGQoJ2Fycml2ZScpOyBodG1sLmNsYXNzTGlzdC5yZW1vdmUoJ2F3YXknKTsgc2h1dCgpOyBsZW5pcz8ucmVzaXplKCk7IGp1bXAodG9wID8/IChoYXNoIHx8IDApLCBmYWxzZSk7IGJlZ2luKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ21haW4nKSk7IGZseSgpOyBuYXYuc2hvdygpOyBhd2FpdCBmcmFtZSgpOyBhd2FpdCBmcmFtZSgpOyBodG1sLmNsYXNzTGlzdC5yZW1vdmUoJ2Fycml2ZScpO1xuICAgIGNvbnN0IGggPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCdtYWluIGgxJyk7IGlmIChoICYmICFoYXNoKSB7IGgudGFiSW5kZXggPSAtMTsgaC5mb2N1cyh7IHByZXZlbnRTY3JvbGw6IHRydWUgfSk7IH0gY29uc3Qgc2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NheScpOyBpZiAoc2F5KSBzYXkudGV4dENvbnRlbnQgPSBkb2N1bWVudC50aXRsZTtcbiAgfSxcbn0pO1xuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4geyBjb25zdCBiID0gZS50YXJnZXQuY2xvc2VzdCgnW2RhdGEtbWVudV0nKTsgaWYgKCFiKSByZXR1cm47IGNvbnN0IG9wZW4gPSBodG1sLmNsYXNzTGlzdC50b2dnbGUoJ21lbnUtb3BlbicpOyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1tZW51XScpLmZvckVhY2goKHgpID0+IHguc2V0QXR0cmlidXRlKCdhcmlhLWV4cGFuZGVkJywgb3BlbikpOyBvcGVuID8gbGVuaXM/LnN0b3AoKSA6IGxlbmlzPy5zdGFydCgpOyBpZiAob3BlbikgbmF2LnNob3coKTsgfSk7XG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHsgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiBodG1sLmNsYXNzTGlzdC5jb250YWlucygnbWVudS1vcGVuJykpIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLW1lbnVdJykuY2xpY2soKTsgfSk7XG5cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgYXN5bmMgKGUpID0+IHsgY29uc3QgYiA9IGUudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLWNvcHldJyk7IGlmICghYikgcmV0dXJuOyBjb25zdCB0ID0gYi5xdWVyeVNlbGVjdG9yKCdzcGFuJyk7IHRyeSB7IGF3YWl0IG5hdmlnYXRvci5jbGlwYm9hcmQud3JpdGVUZXh0KGIuZGF0YXNldC5jb3B5KTsgYi5jbGFzc0xpc3QuYWRkKCdkb25lJyk7IHQudGV4dENvbnRlbnQgPSAnQ29waWVkJzsgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NheScpLnRleHRDb250ZW50ID0gJ0VtYWlsIGFkZHJlc3MgY29waWVkJzsgfSBjYXRjaCB7IHQudGV4dENvbnRlbnQgPSAnUHJlc3MgQ3RybCtDJzsgY29uc3QgciA9IGRvY3VtZW50LmNyZWF0ZVJhbmdlKCk7IHIuc2VsZWN0Tm9kZUNvbnRlbnRzKGIucHJldmlvdXNTaWJsaW5nKTsgZ2V0U2VsZWN0aW9uKCkucmVtb3ZlQWxsUmFuZ2VzKCk7IGdldFNlbGVjdGlvbigpLmFkZFJhbmdlKHIpOyB9IHNldFRpbWVvdXQoKCkgPT4geyBiLmNsYXNzTGlzdC5yZW1vdmUoJ2RvbmUnKTsgdC50ZXh0Q29udGVudCA9ICdDb3B5JzsgfSwgMjIwMCk7IH0pO1xuXG4vLyAtLS0tLS0tLS0tIG9wZW5pbmc6IG9uY2UgcGVyIHZpc2l0IHRoZSBpbml0aWFscyBzdGFuZCBhbG9uZSB3aGlsZSB0aGUgZmVhdGhlciBncm93cywgdGhlbiBib3RoIG1vdmUgdG8gdGhlaXIgcGxhY2VzIGluIHRoZSBwYWdlXG5jb25zdCBncm93ID0gKG1zKSA9PiBuZXcgUHJvbWlzZSgob2spID0+IHsgaWYgKCFkaXJlY3RvcikgcmV0dXJuIG9rKCk7IGNvbnN0IHQwID0gcGVyZm9ybWFuY2Uubm93KCksIGdvID0gKHQpID0+IHsgY29uc3QgayA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsICh0IC0gdDApIC8gbXMpKSwgZSA9IDEgLSBNYXRoLnBvdygxIC0gaywgMi4yKTsgZGlyZWN0b3IuZ2F0ZShNYXRoLm1heCguMDAyLCBlKSk7IGsgPCAxID8gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGdvKSA6IG9rKCk7IH07IHJlcXVlc3RBbmltYXRpb25GcmFtZShnbyk7IH0pO1xuYXN5bmMgZnVuY3Rpb24gc3RhcnQoKSB7XG4gIGNvbnN0IGJvb3QgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1ib290XScpLCBtYWluID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignbWFpbicpLCBmb250cyA9IFByb21pc2UucmFjZShbZG9jdW1lbnQuZm9udHMucmVhZHksIHdhaXQoMTUwMCldKTsgbWVhc3VyZSgpOyByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIGNvbnN0IGJhY2sgPSBoaXN0b3J5LnN0YXRlPy55IHx8IDAsIGZpcnN0ID0gYm9vdCAmJiBodG1sLmNsYXNzTGlzdC5jb250YWlucygnYm9vdGluZycpICYmIGRpcmVjdG9yICYmICFiYWNrICYmIGxvY2F0aW9uLmhhc2gubGVuZ3RoIDwgMjtcbiAgaWYgKCFmaXJzdCkgeyBodG1sLmNsYXNzTGlzdC5yZW1vdmUoJ2Jvb3RpbmcnKTsgYm9vdD8ucmVtb3ZlKCk7IGJlZ2luKG1haW4pOyBpZiAobG9jYXRpb24uaGFzaC5sZW5ndGggPiAxIHx8IGJhY2spIHsgYXdhaXQgZm9udHM7IG1lYXN1cmUoKTsganVtcChiYWNrIHx8IGxvY2F0aW9uLmhhc2gsIGZhbHNlKTsgfSBkaXJlY3Rvcj8uZ2F0ZSguMDAyKTsgZ3JvdygxMTAwKTsgZm9udHMudGhlbihtZWFzdXJlKTsgcmV0dXJuOyB9XG4gIGxlbmlzLnN0b3AoKTsgZGlyZWN0b3Iuc2Nhbihib290KTsgYXdhaXQgUHJvbWlzZS5hbGwoW2dyb3coOTUwKSwgZm9udHMsIHdhaXQoOTUwKV0pOyBkaXJlY3Rvci5ob2xkKCk7IGJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtcGx1bWVdJykucmVtb3ZlKCk7IGJlZ2luKG1haW4pOyBkaXJlY3Rvci5yZWxlYXNlKDExNTApOyBodG1sLmNsYXNzTGlzdC5hZGQoJ29wZW5lZCcpO1xuICBjb25zdCBlYXNlID0gJ2N1YmljLWJlemllciguNjIsLjAyLC4xNCwxKScsIHBhaXJzID0gWy4uLmJvb3QucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtbGV0dGVyXScpXS5tYXAoKGIpID0+IFtiLCBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1sYW5kPVwiJHtiLmRhdGFzZXQubGV0dGVyfVwiXWApXSkuZmlsdGVyKChbLCBoXSkgPT4gaCk7XG4gIGF3YWl0IFByb21pc2UuYWxsKHBhaXJzLm1hcCgoW2IsIGhdKSA9PiB7IGNvbnN0IGEgPSBiLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLCB6ID0gaC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTsgcmV0dXJuIGIuYW5pbWF0ZShbeyB0cmFuc2Zvcm06ICdub25lJyB9LCB7IHRyYW5zZm9ybTogYHRyYW5zbGF0ZSgke3oubGVmdCAtIGEubGVmdH1weCwgJHt6LnRvcCAtIGEudG9wfXB4KSBzY2FsZSgke3ouaGVpZ2h0IC8gYS5oZWlnaHR9KWAgfV0sIHsgZHVyYXRpb246IDk1MCwgZWFzaW5nOiBlYXNlLCBmaWxsOiAnZm9yd2FyZHMnIH0pLmZpbmlzaGVkOyB9KSk7XG4gIGh0bWwuY2xhc3NMaXN0LnJlbW92ZSgnYm9vdGluZycsICdvcGVuZWQnKTsgYm9vdC5yZW1vdmUoKTsgbGVuaXMuc3RhcnQoKTsgbWVhc3VyZSgpO1xufVxuc3RhcnQoKTsgd2luZG93LmxlbmlzID0gbGVuaXM7IGlmIChERVYpIE9iamVjdC5hc3NpZ24od2luZG93LCB7IGRpcmVjdG9yLCBzdGFnZSwgcm91dGVyIH0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7QUNRQSxTQUFnQixNQUFNLEtBQWEsT0FBZSxLQUFhO0FBQzdELFNBQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLE9BQU8sR0FBRyxDQUFDO0FBQzNDO0FBcUJBLFNBQWdCLEtBQUssR0FBVyxHQUFXLEdBQVc7QUFDcEQsVUFBUSxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQzNCO0FBWUEsU0FBZ0IsS0FBSyxHQUFXLEdBQVcsUUFBZ0IsV0FBbUI7QUFDNUUsU0FBTyxLQUFLLEdBQUcsR0FBRyxJQUFJLEtBQUssSUFBSSxDQUFDLFNBQVMsU0FBUyxDQUFDO0FBQ3JEO0FBVUEsU0FBZ0IsT0FBTyxHQUFXLEdBQVc7QUFDM0MsVUFBUyxJQUFJLElBQUssS0FBSztBQUN6QjtBQzNDQSxJQUFNLFVBQVU7QUFVaEIsSUFBYSxVQUFiLE1BQXFCO0VBQ25CLFlBQVk7RUFDWixRQUFRO0VBQ1IsT0FBTztFQUNQLEtBQUs7RUFDTCxjQUFjO0VBR2Q7RUFDQTtFQUNBO0VBQ0E7Ozs7OztFQU9BLFFBQVEsV0FBbUI7QUFDekIsUUFBSSxDQUFDLEtBQUssVUFBVztBQUVyQixRQUFJLFlBQVk7QUFFaEIsUUFBSSxLQUFLLFlBQVksS0FBSyxRQUFRO0FBQ2hDLFdBQUssZUFBZTtBQUNwQixZQUFNLGlCQUFpQixNQUFNLEdBQUcsS0FBSyxjQUFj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QUFLLENBQUMsUUFBTyxHQUFHLE1BQUssR0FBRyxJQUFJLENBQUMsR0FBRyxHQUFHLENBQUMsR0FBRyxNQUFNLE1BQU0sS0FBSyxJQUFJO0FBQUEsRUFDMUYsUUFBUyxFQUFFLElBQUksTUFBSyxJQUFJLE1BQUssS0FBSyxDQUFDLEdBQUcsTUFBSyxHQUFFLEdBQUcsSUFBSSxDQUFDLEdBQUcsR0FBRyxDQUFDLEdBQUcsTUFBTSxNQUFNLEtBQUssTUFBTSxLQUFLLEtBQUs7QUFBQSxFQUNoRyxNQUFTLEVBQUUsSUFBSSxNQUFLLElBQUksS0FBSSxLQUFLLENBQUMsR0FBRyxLQUFJLElBQUcsR0FBRyxJQUFJLENBQUMsR0FBRyxHQUFHLENBQUMsR0FBRyxNQUFNLE1BQU0sS0FBSyxLQUFLO0FBQUEsRUFDcEYsS0FBUyxFQUFFLElBQUksT0FBTyxJQUFJLEtBQUksS0FBSyxDQUFDLEdBQUcsUUFBTyxLQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsR0FBRyxDQUFDLEdBQUcsTUFBTSxNQUFNLEtBQUssS0FBSyxNQUFNLEtBQUs7QUFBQSxFQUNyRyxNQUFTLEVBQUUsSUFBSSxNQUFLLElBQUksT0FBTSxLQUFLLENBQUMsT0FBTSxRQUFPLENBQUMsR0FBRyxJQUFJLENBQUMsR0FBRyxHQUFHLENBQUMsR0FBRyxNQUFNLE1BQU0sS0FBSyxLQUFLO0FBQzVGO0FBQ0EsS0FBSyxZQUFZLElBQUksS0FBSzs7O0FDTDFCLElBQU07QUFBQTtBQUFBLEVBQWU7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQTRCckIsSUFBTTtBQUFBO0FBQUEsRUFBZTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtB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QUFJLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBRWxQLFdBQVMsS0FBSyxNQUFNLEVBQUUsSUFBSSxNQUFBRSxPQUFNLE1BQU0sT0FBTyxNQUFNLEdBQUcsSUFBSSxNQUFNLEdBQUcsTUFBTSxHQUFHLFNBQVMsTUFBTSxLQUFLLEdBQUc7QUFDakcsVUFBTSxLQUFLLEtBQUssTUFBTSxHQUFHLEVBQUUsQ0FBQyxHQUFHLElBQUksT0FBTyxJQUFJLEVBQUU7QUFBRyxRQUFJLENBQUMsS0FBSyxRQUFRLFFBQVEsU0FBUyxLQUFNO0FBQVEsVUFBTSxJQUFJLEtBQUssRUFBRTtBQUFHLGFBQVMsVUFBVSxDQUFDLEVBQUU7QUFBSyxVQUFNLElBQUksS0FBSyxJQUFJLElBQUksRUFBRSxLQUFLLEdBQUcsR0FBRyxJQUFJLElBQUksTUFBTSxLQUFLLENBQUMsR0FBRyxHQUFHLENBQUMsR0FBRyxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsSUFBSSxJQUFJLE9BQU9BLE9BQU0sT0FBTyxNQUFNLFFBQVEsT0FBTyxPQUFPLE1BQU0sS0FBSyxFQUFFLElBQUksUUFBUSxTQUFTLElBQUksR0FBRyxRQUFRLE9BQU8sTUFBTSxPQUFPLEVBQUUsT0FBTyxJQUFJLEdBQUcsTUFBTSxRQUFRLEtBQUssU0FBUyxNQUFNLElBQUksSUFBSSxJQUFJLE1BQU0sS0FBSyxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sRUFBRTtBQUNwYyxhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUFFLFVBQUksSUFBSSxDQUFDLElBQUksRUFBRSxDQUFDLElBQUk7QUFBRyxVQUFJLElBQUksSUFBSSxDQUFDLElBQUksR0FBRyxDQUFDLElBQUk7QUFBRyxVQUFJLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxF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QUFTLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sR0FBRyxJQUFLLEtBQUksS0FBSyxFQUFFLE1BQU0sR0FBRyxJQUFJLE9BQU0sT0FBTSxFQUFFLENBQUMsR0FBRyxHQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsQ0FBQyxJQUFLLEdBQUcsR0FBRyxNQUFLLEVBQUUsR0FBRSxHQUFHLEtBQUssSUFBSSxNQUFLLE9BQU0sRUFBRSxDQUFDLEdBQUcsR0FBRyxPQUFPLE1BQU0sR0FBRyxHQUFHLEVBQUUsRUFBRSxDQUFDO0FBQzVMLGFBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxHQUFHLEtBQUs7QUFDakMsWUFBTSxLQUFLLElBQUksRUFBRSxNQUFNLE9BQU87QUFBSSxVQUFJLEtBQUssRUFBRSxNQUFNLEdBQUcsSUFBSSxLQUFLLEtBQUssQ0FBQyxHQUFHLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxJQUFJLEVBQUUsQ0FBQyxLQUFLLEdBQUcsR0FBRyxPQUFNLEVBQUUsSUFBRyxHQUFHLEtBQUssSUFBSSxPQUFNLE9BQU0sQ0FBQyxLQUFLLElBQUksRUFBRSxJQUFHLElBQUksR0FBRyxPQUFPLE1BQU0sR0FBRyxHQUFHLEVBQUUsRUFBRSxDQUFDO0FBQUEsSUFDOUw7QUFDQSxVQUFNLFFBQVEsQ0FBQyxHQUFHLE1BQU07QUFBRSxVQUFJLElBQUk7QUFBRyxRQUFFLE1BQU07QUFBSSxXQUFLLElBQUksTUFBSyxJQUFJLEdBQUcsS0FBSyxNQUFNO0FBQUUsY0FBTSxDQUFDLEdBQUcsQ0FBQyxJQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUcsWUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEtBQUssUUFBUSxLQUFLLEdBQUcsQ0FBQyxJQUFJLEtBQUssSUFBSSxLQUFLO0FBQUEsTUFBTztBQUFFLFFBQUUsT0FBTztBQUFHLFFBQUUsS0FBSztBQUFHLGFBQU87QUFBQSxJQUFHO0FBQ3JOLGFBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLFlBQU0sS0FBSyxJQUFJLE1BQUssRUFBRSxHQUFFLEtBQUs7QUFBTSxVQUFJLEtBQUssTUFBTSxFQUFFLE1BQU0sR0FBRyxJQUFJLE9BQU0sTUFBTSxNQUFNLENBQUMsR0FBRyxJQUFJLElBQUksSUFBSSxJQUFJLENBQUMsSUFBSSxFQUFFLEdBQUcsS0FBSyxHQUFHLEdBQUcsTUFBSyxHQUFHLE9BQU8sTUFBTSxHQUFHLEdBQUcsRUFBRSxHQUFHLEtBQUssRUFBRSxHQUFHLE9BQU8sRUFBRSxJQUFJLEVBQUUsSUFBSSxPQUFNLE1BQU0sS0FBSyxJQUFJLElBQUksR0FBRyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7QUFBQSxJQUNoTztBQUNBLGFBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxLQUFLO0FBQzVCLFlBQU0sS0FBSyxJQUFJLE1BQUssRUFBRSxHQUFFLEtBQUs7QUFBSyxVQUFJLEtBQUssTUFBTSxFQUFFLE1BQU0sR0FBRyxNQUFNLFFBQVEsSUFBSSxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUksSUFBSSxJQUFJLEtBQUksS0FBSyxJQUFJLEdBQUcsSUFBRyxDQUFDLElBQUksRUFBRSxHQUFFLENBQUMsSUFBSSxHQUFHLEdBQUcsTUFBSyxHQUFHLE9BQU8sTUFBTSxHQUFHLEdBQUcsRUFBRSxHQUFHLEtBQUssRUFBRSxHQUFHLE9BQU8sRUFBRSxJQUFJLEVBQUUsSUFBSSxJQUFHLENBQUM7QUFBQSxJQUNwTjtBQUFBLEVBQ0Y7QUFDQSxTQUFPLElBQUksS0FBSyxDQUFDLEdBQUcsTUFBTSxFQUFFLE9BQU8sRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFLENBQUM7QUFDeEQ7QUFFTyxJQUFNO0FBQUE7QUFBQSxFQUF1QjtBQUFBO0FBQUE7QUFBQTtBQUFBLCtCQUlMLElBQUksRUFBRSxRQUFRLENBQUMsQ0FBQyxZQUFZLElBQUksR0FBRyxRQUFRLENBQUMsQ0FBQyxLQUFLLElBQUksR0FBRyxRQUFRLENBQUMsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsMkNBY3ZELElBQUksSUFBSSxJQUFJLEtBQUssS0FBSyxRQUFRLENBQUMsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBV3BFLElBQU07QUFBQTtBQUFBLEVBQXFCO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFXbEMsSUFBTTtBQUFBO0FBQUEsRUFBb0I7QUFBQTtBQUFBO0FBQUEsUUFHbEIsUUFBUTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFvQmhCLElBQU07QUFBQTtBQUFBLEVBQW9CO0FBQUE7QUFBQSxRQUVsQixVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQWNsQixJQUFNO0FBQUE7QUFBQSxFQUFvQiw2RUFBNkUsUUFBUTtBQUFBO0FBQUEsbURBRTVELElBQUksUUFBUSxDQUFDLENBQUMsc0dBQXNHLElBQUksUUFBUSxDQUFDLENBQUM7QUFBQTtBQUFBO0FBRXJMLElBQU07QUFBQTtBQUFBLEVBQW9CO0FBQUEsaUhBQ3VGLElBQUksUUFBUSxDQUFDLENBQUM7QUFBQTtBQUV4SCxTQUFTLFlBQVksSUFBSSxFQUFFLFVBQVUsR0FBRyxPQUFPLEdBQUcsSUFBSSxDQUFDLEdBQUc7QUFDL0QsUUFBTSxRQUFRLFVBQVUsT0FBTyxHQUFHLElBQUksTUFBTSxRQUFRLE9BQU8sUUFBUSxJQUFJLFNBQVMsT0FBTyxHQUFHLE9BQU8sUUFBUSxJQUFJLFNBQVMsT0FBTztBQUM3SCxRQUFNLFFBQVEsQ0FBQyxHQUFHLEdBQUcsSUFBSSxPQUFPO0FBQUUsVUFBTSxJQUFJLElBQUksY0FBYyxJQUFJLEtBQUssQ0FBQyxHQUFHLE1BQU0sQ0FBQztBQUFHLGFBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQUUsWUFBTSxJQUFJLE1BQU0sS0FBSyxNQUFNLElBQUk7QUFBRyxRQUFFLElBQUksSUFBSSxDQUFDLE1BQUssR0FBRyxLQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxJQUFJLENBQUM7QUFBRyxVQUFJLElBQUksR0FBRztBQUFFLGNBQU0sSUFBSSxJQUFJO0FBQUcsWUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLE1BQUc7QUFBQSxJQUFFO0FBQUUsV0FBTyxDQUFDLEdBQUcsSUFBSSxZQUFZLEdBQUcsQ0FBQztBQUFBLEVBQUc7QUFDN1QsUUFBTSxJQUFJLElBQUksYUFBYSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksYUFBYSxJQUFJLENBQUM7QUFBRyxRQUFNLFFBQVEsQ0FBQyxHQUFHLE1BQU07QUFBRSxNQUFFLElBQUksQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxJQUFJLENBQUM7QUFBRyxNQUFFLElBQUksQ0FBQyxFQUFFLE1BQU0sRUFBRSxHQUFHLEVBQUUsTUFBTSxFQUFFLENBQUMsR0FBRyxJQUFJLENBQUM7QUFBQSxFQUFHLENBQUM7QUFDM0ssUUFBTSxNQUFNLENBQUNFLFFBQU8sQ0FBQyxHQUFHLEdBQUcsTUFBTTtBQUFFLFVBQU0sSUFBSSxHQUFHLGtCQUFrQjtBQUFHLE9BQUcsZ0JBQWdCLENBQUM7QUFBRyxXQUFPLElBQUksQ0FBQztBQUFHLE9BQUcsd0JBQXdCLENBQUM7QUFBRyxPQUFHLG9CQUFvQixHQUFHLEdBQUcsR0FBRyxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBQUcsSUFBQUEsT0FBTSxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQUUsYUFBTyxJQUFJLENBQUM7QUFBRyxTQUFHLHdCQUF3QixJQUFJLENBQUM7QUFBRyxTQUFHLG9CQUFvQixJQUFJLEdBQUcsR0FBRyxHQUFHLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBRyxTQUFHLG9CQUFvQixJQUFJLEdBQUcsQ0FBQztBQUFBLElBQUcsQ0FBQztBQUFHLFdBQU8sSUFBSSxLQUFLLEdBQUcsb0JBQW9CO0FBQUcsT0FBRyxnQkFBZ0IsSUFBSTtBQUFHLFdBQU8sQ0FBQyxHQUFHLElBQUksTUFBTTtBQUFBLEVBQUc7QUFDdGMsUUFBTSxDQUFDLElBQUksRUFBRSxJQUFJLElBQUksQ0FBQyxHQUFHLENBQUMsR0FBRyxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsSUFBSSxFQUFFLElBQUksSUFBSSxDQUFDLEdBQUcsTUFBTSxJQUFJLE1BQU0sTUFBSyxHQUFFLENBQUM7QUFDbkcsUUFBTSxJQUFJLEVBQUUsT0FBTyxHQUFHLE9BQU8sR0FBRyxPQUFPLEdBQUcsT0FBTyxHQUFHLFFBQVEsR0FBRyxRQUFRLENBQUMsTUFBSyxJQUFHLEdBQUcsT0FBTyxFQUFFO0FBQzVGLFNBQU87QUFBQSxJQUFFO0FBQUEsSUFBRztBQUFBLElBQU8sT0FBTyxNQUFNLEtBQUssTUFBTSxLQUFLLEtBQUssTUFBTTtBQUFBLElBQ3pELEtBQUssQ0FBQyxPQUFPLE1BQU07QUFBRSxZQUFNLElBQUksSUFBSTtBQUFHLGFBQU8sQ0FBQyxRQUFRLFNBQVEsS0FBSyxJQUFJLE9BQU0sSUFBSSxJQUFJLElBQUksT0FBTyxPQUFPLFFBQU8sS0FBSyxDQUFDO0FBQUEsSUFBRztBQUFBO0FBQUEsSUFDdkgsS0FBSyxHQUFHQyxPQUFNO0FBQUUsU0FBRyxRQUFRLEdBQUcsVUFBVTtBQUFHLFNBQUcsVUFBVSxLQUFLO0FBQUcsV0FBSyxJQUFJLEVBQUUsR0FBRyxHQUFHLElBQUksR0FBRyxPQUFPQSxNQUFLLENBQUM7QUFBRyxTQUFHLGdCQUFnQixFQUFFO0FBQUcsU0FBRyxzQkFBc0IsR0FBRyxXQUFXLElBQUksR0FBRyxnQkFBZ0IsR0FBRyxDQUFDO0FBQUcsV0FBSyxJQUFJLEVBQUUsR0FBRyxHQUFHLElBQUksR0FBRyxPQUFPQSxNQUFLLENBQUM7QUFBRyxTQUFHLGdCQUFnQixFQUFFO0FBQUcsU0FBRyxhQUFhLEdBQUcsV0FBVyxJQUFJLEdBQUcsZ0JBQWdCLENBQUM7QUFBRyxTQUFHLGdCQUFnQixJQUFJO0FBQUEsSUFBRztBQUFBLEVBQUU7QUFDOVY7OztBQ3RJTyxJQUFNLE1BQU0sQ0FBQyxTQUFTLEtBQUssSUFBSSxFQUFFO0FBQ3hDLElBQU0sTUFBTSxJQUFJO0FBQWhCLElBQW1CLEtBQUssQ0FBQyxHQUFHLEdBQUcsTUFBTTtBQUFFLFFBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxJQUFJLE1BQU0sSUFBSSxFQUFFLENBQUM7QUFBRyxTQUFPLElBQUksS0FBSyxJQUFJLElBQUk7QUFBSTtBQUduSCxTQUFTLElBQUksTUFBTUMsT0FBTSxJQUFJLElBQUksTUFBTSxXQUFXO0FBQUUsVUFBUSxLQUFLQSxLQUFJO0FBQUcsUUFBTSxDQUFDLElBQUksRUFBRSxJQUFJLE9BQU8sS0FBSyxHQUFHLElBQUksSUFBSSxDQUFDO0FBQUcsU0FBTyxRQUFRLFVBQVUsS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLEVBQUUsSUFBSSxRQUFRLFVBQVUsS0FBSyxLQUFLLFFBQVEsV0FBVyxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLEVBQUU7QUFBRztBQUUvUCxTQUFTLFVBQVVDLFNBQVEsRUFBRSxNQUFNLE9BQU8sT0FBTyxNQUFNLE1BQU0sU0FBUyxLQUFLLENBQUMsRUFBRSxJQUFJLENBQUMsR0FBRztBQUMzRixRQUFNLEtBQUtBLFFBQU8sV0FBVyxVQUFVLEVBQUUsT0FBTyxNQUFNLFdBQVcsTUFBTSxvQkFBb0IsTUFBTSxpQkFBaUIsb0JBQW9CLDhCQUE4QixNQUFNLENBQUM7QUFBRyxNQUFJLENBQUMsR0FBSSxRQUFPO0FBQzlMLFFBQU0sUUFBUSxVQUFVLElBQUksRUFBRSxNQUFNLEtBQUssQ0FBQyxHQUFHLFVBQVUsWUFBWSxJQUFJLEVBQUUsU0FBUyxPQUFPLE9BQU0sR0FBRyxNQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBQy9ILEtBQUcsT0FBTyxHQUFHLEtBQUs7QUFBRyxLQUFHLFVBQVUsR0FBRyxLQUFLLEdBQUcsbUJBQW1CO0FBQUcsS0FBRyxXQUFXLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBRyxLQUFHLFFBQVEsR0FBRyxTQUFTO0FBQ3JILFFBQU0sSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJO0FBQUcsTUFBSUMsS0FBSSxHQUFHQyxLQUFJLEdBQUcsUUFBUSxHQUFHLFFBQVEsR0FBRyxRQUFRLE1BQU0sT0FBTztBQUNqSCxFQUFBRixRQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQUUsTUFBRSxlQUFlO0FBQUcsV0FBTztBQUFNLElBQUFBLFFBQU8sY0FBYyxJQUFJLE1BQU0sWUFBWSxDQUFDO0FBQUEsRUFBRyxDQUFDO0FBQ3RJLFFBQU0sU0FBUyxDQUFDLEdBQUcsR0FBRyxJQUFJLEtBQUssSUFBSSxvQkFBb0IsR0FBRyxHQUFHLE1BQU07QUFBRSxRQUFJLE1BQU1DLE1BQUssTUFBTUMsTUFBSyxNQUFNLE1BQU87QUFBUSxJQUFBRCxLQUFJO0FBQUcsSUFBQUMsS0FBSTtBQUFHLFlBQVE7QUFBRyxJQUFBRixRQUFPLE1BQU0sU0FBUyxJQUFJO0FBQU0sSUFBQUEsUUFBTyxRQUFRLEtBQUssTUFBTSxJQUFJLENBQUM7QUFBRyxJQUFBQSxRQUFPLFNBQVMsS0FBSyxNQUFNLElBQUksQ0FBQztBQUFHLE9BQUcsU0FBUyxHQUFHLEdBQUdBLFFBQU8sT0FBT0EsUUFBTyxNQUFNO0FBQUEsRUFBRztBQUdsUyxXQUFTLEtBQUssR0FBRyxHQUFHLE1BQU07QUFDeEIsUUFBSSxLQUFNO0FBQVEsVUFBTSxLQUFLLEtBQUssRUFBRSxRQUFRLFFBQVEsRUFBRSxPQUFPLFNBQVMsTUFBTSxJQUFJLEVBQUUsQ0FBQyxLQUFLLE1BQU0sSUFBSSxFQUFFLENBQUMsSUFBSSxLQUFLLEtBQUssRUFBRSxRQUFRLFFBQVEsRUFBRSxPQUFPO0FBQzlJLFFBQUksQ0FBQyxNQUFNLENBQUMsSUFBSTtBQUFFLFVBQUksQ0FBQyxPQUFPO0FBQUUsV0FBRyxNQUFNLEdBQUcsbUJBQW1CLEdBQUcsZ0JBQWdCO0FBQUcsZ0JBQVE7QUFBQSxNQUFNO0FBQUU7QUFBQSxJQUFRO0FBQzdHLE9BQUcsVUFBVSxJQUFJO0FBQUcsT0FBRyxNQUFNLEdBQUcsbUJBQW1CLEdBQUcsZ0JBQWdCO0FBQUcsWUFBUTtBQUFPLFVBQU0sU0FBU0MsS0FBSUM7QUFDM0csUUFBSSxJQUFJO0FBRU4sV0FBSyxJQUFJLFFBQVEsRUFBRSxJQUFJLEVBQUUsRUFBRTtBQUFHLFlBQU0sT0FBTyxDQUFDRixRQUFPLE9BQU9BLFFBQU8sTUFBTSxHQUFHLE1BQU0sQ0FBQyxNQUFNLEdBQUcsTUFBTSxVQUFVO0FBQUUsZ0JBQVEsR0FBRyxDQUFDO0FBQUcsY0FBTSxLQUFLLE1BQU0sRUFBRSxJQUFJLEdBQUcsTUFBTSxJQUFJLE1BQU0sT0FBTyxFQUFFLE9BQU8sTUFBTSxHQUFHLEVBQUUsR0FBRyxJQUFJLENBQUMsRUFBRSxLQUFLLEdBQUcsRUFBRSxLQUFLLEdBQUcsRUFBRSxLQUFLLENBQUMsR0FBRyxRQUFRLFFBQVEsTUFBSyxNQUFNLEtBQUssRUFBRSxPQUFPLEdBQUcsR0FBRyxNQUFNLENBQUM7QUFBQSxNQUFHLEdBQUcsS0FBSyxFQUFFLEVBQUUsTUFBTSxHQUFHLEVBQUUsQ0FBQyxHQUFHLEtBQUssRUFBRSxFQUFFLE1BQU0sR0FBRyxFQUFFLENBQUMsR0FBRyxJQUFJLEVBQUU7QUFDelYsVUFBSSxPQUFPLEdBQUksS0FBSSxJQUFJLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsRUFBRSxTQUFTLE1BQU0sSUFBSSxJQUFJLElBQUksTUFBTSxFQUFFLEVBQUUsU0FBUyxNQUFNLElBQUksSUFBSSxHQUFHLENBQUM7QUFBQSxXQUM1RztBQUFFLGNBQU0sS0FBSyxLQUFLLEVBQUUsQ0FBQyxHQUFHLEtBQUssS0FBSyxFQUFFLENBQUMsR0FBR0QsUUFBTyxDQUFDLEdBQUcsR0FBRyxHQUFHLE9BQU8sRUFBRSxHQUFHLEdBQUcsQ0FBQyxFQUFFLElBQUksSUFBSSxFQUFFLEVBQUUsSUFBSSxLQUFLLEtBQUssR0FBRyxHQUFHLEVBQUUsSUFBSSxFQUFFO0FBQUksWUFBSSxJQUFJLElBQUksS0FBSSxJQUFJQSxNQUFLLEVBQUUsSUFBSSxJQUFJLE9BQU8sSUFBSSxHQUFHLElBQUksTUFBSyxDQUFDLEdBQUcsRUFBRSxRQUFRLElBQUksR0FBRyxHQUFHLE1BQUssSUFBRyxFQUFFO0FBQUcsWUFBSSxJQUFJLElBQUksS0FBSSxJQUFJQSxNQUFLLEVBQUUsSUFBSSxJQUFJLFNBQVMsSUFBSSxNQUFNLElBQUksSUFBSSxNQUFLLE1BQUssQ0FBQyxHQUFHLEVBQUUsT0FBTyxHQUFHLEdBQUcsTUFBSyxJQUFHLENBQUM7QUFBQSxNQUFHO0FBQUEsSUFDcFU7QUFDQSxRQUFJLElBQUk7QUFBRSxjQUFRLEdBQUcsRUFBRSxJQUFJO0FBQUcsV0FBSyxJQUFJLFFBQVEsRUFBRSxJQUFJLEVBQUUsRUFBRTtBQUFHLFlBQU0sSUFBSSxRQUFRO0FBQUcsUUFBRSxRQUFRO0FBQU0sUUFBRSxRQUFRLEVBQUUsUUFBUTtBQUFHLFFBQUUsUUFBUSxFQUFFO0FBQU0sUUFBRSxRQUFRLEVBQUUsUUFBUTtBQUFHLFFBQUUsU0FBUyxFQUFFO0FBQU8sUUFBRSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQVEsUUFBRSxRQUFRLEVBQUUsUUFBUTtBQUFHLGNBQVEsS0FBSyxHQUFHLEVBQUU7QUFBQSxJQUFHO0FBQUEsRUFDblE7QUFDQSxTQUFPLEVBQUUsSUFBSSxRQUFBQyxTQUFRLE9BQU8sU0FBUyxRQUFRLE1BQU0sSUFBSSxTQUFTO0FBQUUsV0FBT0MsS0FBSUM7QUFBQSxFQUFHLEdBQUcsSUFBSSxPQUFPO0FBQUUsV0FBTyxDQUFDRCxJQUFHQyxJQUFHLEtBQUs7QUFBQSxFQUFHLEdBQUcsVUFBVSxDQUFDLE1BQU07QUFBRSxZQUFRO0FBQUEsRUFBRyxHQUFHLElBQUksUUFBUTtBQUFFLFdBQU87QUFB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LENBQUM7QUFBRyxlQUFTLENBQUM7QUFBRyxhQUFPO0FBQUEsSUFBTyxDQUFDO0FBQUcsU0FBSyxJQUFJLEdBQUcsR0FBRztBQUFHLFdBQU87QUFBQSxFQUMxTjtBQUNBLFdBQVNELFFBQU87QUFBRSxVQUFNLElBQUksT0FBTyxTQUFTLE9BQU8sQ0FBQyxHQUFHLEtBQUssRUFBRSxLQUFLLENBQUMsR0FBRyxNQUFNLEtBQUssSUFBSSxFQUFFLE1BQU0sQ0FBQyxJQUFJLEtBQUssSUFBSSxFQUFFLE1BQU0sQ0FBQyxDQUFDLEVBQUUsTUFBTSxHQUFHLENBQUMsR0FBRyxJQUFJLEtBQUssQ0FBQztBQUFHLGNBQVUsS0FBSyxFQUFFLE1BQU0sSUFBSUQsTUFBSyxFQUFFLFNBQVMsSUFBSSxFQUFFLE9BQU87QUFBSSxTQUFLLFFBQVEsQ0FBQyxNQUFNLEtBQUssRUFBRSxJQUFJLENBQUM7QUFBQSxFQUFHO0FBQ2pQLFFBQU0sT0FBTyxDQUFDLFNBQVM7QUFBRSxVQUFNLElBQUksS0FBSyxJQUFJLEtBQUssTUFBTSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQUcsV0FBTyxNQUFNLFNBQVksSUFBSSxPQUFPLElBQUksS0FBSyxLQUFLLFFBQVEsR0FBRyxHQUFHLEdBQUUsQ0FBQztBQUFBLEVBQUc7QUFHdkksV0FBUyxLQUFLLEdBQUcsR0FBRyxNQUFNO0FBQUUsVUFBTSxJQUFJLEVBQUUsS0FBSyxzQkFBc0I7QUFBRyxRQUFJLE1BQU0sRUFBRTtBQUFLLFFBQUksUUFBUSxFQUFFLElBQUssUUFBTyxDQUFDLEtBQUssSUFBSSxHQUFHLEVBQUUsTUFBTSxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSUEsS0FBSSxFQUFFLE1BQU07QUFBRyxXQUFPLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxRQUFRLEtBQUtELEtBQUksSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLEVBQUUsU0FBUyxLQUFLQyxLQUFJLEdBQUcsSUFBSSxFQUFFLFFBQVFBLElBQUcsSUFBSSxFQUFFLFNBQVNBLEdBQUU7QUFBQSxFQUFHO0FBQ3RTLFdBQVMsS0FBSyxHQUFHLEdBQUc7QUFDbEIsVUFBTUcsUUFBTyxPQUFPLElBQUksR0FBR0MsUUFBTyxFQUFFLElBQUksRUFBRSxLQUFLLEtBQUtELFNBQVEsQ0FBQyxNQUFNLElBQUksT0FBTSxLQUFLLElBQUksUUFBUSxJQUFHLElBQUksU0FBUSxLQUFLLElBQUksSUFBSSxFQUFFLEtBQUssS0FBS0EsU0FBUSxNQUFNLElBQUksUUFBTyxLQUFLLElBQUksUUFBUSxJQUFHLElBQUksU0FBUSxLQUFLLElBQUksSUFBSSxFQUFFLEtBQUssR0FBRztBQUN0TixXQUFPLEVBQUUsR0FBR0MsT0FBTSxHQUFHLElBQUksRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsR0FBRyxJQUFJLEVBQUUsTUFBTSxLQUFLLEVBQUUsSUFBSTtBQUFBLEVBQ25GO0FBQ0EsUUFBTSxZQUFZLENBQUMsR0FBRyxNQUFNO0FBQzFCLFVBQU0sSUFBSU4sT0FBTSxRQUFRLElBQUksQ0FBQyxHQUFHTSxRQUFPLEVBQUUsSUFBSSxFQUFFLEtBQUssTUFBTSxPQUFPLElBQUksTUFBTSxJQUFJLE1BQU0sSUFBSSxFQUFFLEtBQUssTUFBTSxPQUFPLElBQUksTUFBTSxJQUFJLE9BQU0sSUFBSSxFQUFFLEtBQUssR0FBRyxHQUFHLElBQUksRUFBRSxLQUFLLElBQUksRUFBRTtBQUFNLFlBQVFQLE1BQUssRUFBRSxHQUFHTyxPQUFNLEVBQUUsQ0FBQztBQUNwTSxVQUFNLEtBQUssRUFBRSxDQUFDLEdBQUcsS0FBSyxFQUFFLENBQUMsSUFBSTtBQUFJLFdBQU8sRUFBRSxHQUFHQSxPQUFNLEdBQUcsSUFBSSxFQUFFLENBQUMsR0FBRyxJQUFJLEVBQUUsQ0FBQyxHQUFHLEdBQUdQLEtBQUksQ0FBQyxJQUFJLEtBQUtBLEtBQUksQ0FBQyxJQUFJLElBQUksR0FBR0EsS0FBSSxDQUFDLElBQUksS0FBS0EsS0FBSSxDQUFDLElBQUksSUFBSSxHQUFHQSxLQUFJLENBQUMsSUFBSSxLQUFLQSxLQUFJLENBQUMsSUFBSSxHQUFHO0FBQUEsRUFDcks7QUFDQSxRQUFNLE9BQU8sQ0FBQyxHQUFHLE1BQU8sRUFBRSxPQUFPLEVBQUUsT0FBT0csS0FBSSxNQUFNLEtBQUssR0FBR0EsS0FBSSxLQUFJQSxLQUFJLElBQUcsQ0FBQyxJQUFJO0FBRWhGLFdBQVMsS0FBSyxHQUFHO0FBQ2YsUUFBSSxJQUFJLE1BQU0sSUFBSTtBQUFNLFVBQU0sSUFBSSxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFDckQsVUFBTSxJQUFJLFNBQVMsS0FBSyxHQUFHLE9BQU8sS0FBSyxPQUFPLFNBQVNBLEVBQUMsSUFBSSxHQUFHLFdBQVcsVUFBVSxJQUFJLE9BQU8sTUFBTSxLQUFLLElBQUk7QUFFOUcsUUFBSSxRQUFRO0FBQUUsWUFBTSxJQUFJLFFBQVEsSUFBSSxLQUFLLEdBQUcsR0FBRyxLQUFLLEdBQUcsSUFBSSxLQUFLLEVBQUUsSUFBSTtBQUFHLFVBQUksRUFBRyxLQUFJLEVBQUUsR0FBRyxFQUFFLE1BQU0sR0FBRyxFQUFFLE1BQU0sSUFBSSxLQUFLLEdBQUcsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLEdBQUcsT0FBTyxHQUFHLElBQUksRUFBRSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUcsVUFBSSxFQUFHLEdBQUUsS0FBSyxFQUFFO0FBQUEsSUFBSSxPQUM1TDtBQUNILFVBQUksSUFBSSxJQUFJLElBQUk7QUFBRyxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sUUFBUSxLQUFLO0FBQUUsY0FBTSxJQUFJLE1BQU0sQ0FBQyxHQUFHRSxTQUFRLEVBQUUsT0FBT0YsS0FBSSxLQUFJLElBQUlFLFNBQVEsSUFBSSxLQUFLLElBQUlGLEtBQUksT0FBTSxFQUFFLEtBQUssR0FBR0EsS0FBSSxJQUFHO0FBQUcsWUFBSSxJQUFJLEdBQUc7QUFBRSxjQUFJO0FBQUcsY0FBSTtBQUFBLFFBQUc7QUFBQSxNQUFFO0FBQzdMLFVBQUksS0FBSyxLQUFLLENBQUMsVUFBVTtBQUN2QixjQUFNLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxFQUFFLFFBQVEsSUFBSSxJQUFJLE1BQU0sSUFBSSxDQUFDLElBQUksTUFBTSxNQUFNLEVBQUUsT0FBTyxJQUFJLEtBQUssS0FBSyxFQUFFLFNBQVMsR0FBR0EsS0FBSSxNQUFLQSxLQUFJLEdBQUUsQ0FBQyxHQUFHLEtBQUssS0FBSyxHQUFHLEdBQUcsQ0FBQyxDQUFDLEtBQUssRUFBRSxRQUFTLFVBQVUsTUFBTSxDQUFFLEdBQUcsS0FBSyxLQUFLLEVBQUUsSUFBSTtBQUFHLGFBQUssRUFBRSxJQUFJO0FBQUcsWUFBSSxNQUFNLElBQUksQ0FBQyxFQUFHLE1BQUssTUFBTSxJQUFJLENBQUMsRUFBRSxJQUFJO0FBQzdQLGNBQU0sTUFBTSxVQUFVLE1BQU0sS0FBSyxLQUFLLE9BQU8sU0FBU0EsS0FBSSxJQUFJO0FBQzlELFlBQUksS0FBSyxLQUFLLEVBQUUsSUFBSSxLQUFLLElBQUk7QUFBRSxnQkFBTSxLQUFLLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxJQUFJLEtBQUssQ0FBQztBQUFHLGNBQUksRUFBRSxHQUFHLEVBQUUsTUFBTSxHQUFHLEVBQUUsTUFBTSxJQUFJLEtBQUssR0FBRyxFQUFFLEdBQUcsSUFBSSxLQUFLLEdBQUcsRUFBRSxHQUFHLEtBQUssR0FBRyxNQUFNSixNQUFLLEtBQUssRUFBRSxJQUFJLEdBQUcsSUFBSSxDQUFDLElBQUksS0FBSyxPQUFPLEVBQUUsTUFBTSxJQUFJLElBQUksT0FBTSxLQUFLLElBQUksS0FBSyxLQUFLLENBQUMsR0FBRyxJQUFJQSxNQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLElBQUlBLE1BQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxDQUFDLEVBQUU7QUFBQSxRQUFHLFdBQ3pSLEtBQUssS0FBSyxFQUFFLElBQUksR0FBRztBQUFFLGdCQUFNLEtBQUssS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFHLGNBQUksRUFBRSxHQUFHLEVBQUUsTUFBTSxHQUFHLEVBQUUsTUFBTSxJQUFJLEtBQUssR0FBRyxFQUFFLEdBQUcsS0FBSyxHQUFHLE1BQU0sSUFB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RSxHQUFHLElBQUksS0FBSyxHQUFHLEtBQUksQ0FBQyxHQUFHLElBQUksTUFBTSxDQUFDLEdBQUcsT0FBTyxLQUFLLEtBQUssR0FBRyxLQUFJLENBQUMsQ0FBQztBQUFHLGdCQUFRUixNQUFLLEVBQUUsR0FBRyxJQUFJLENBQUM7QUFBRyxjQUFNLEtBQUssQ0FBQyxHQUFHLEdBQUcsQ0FBQyxFQUFFLElBQUksQ0FBQyxNQUFNQSxLQUFJLENBQUMsSUFBSSxPQUFPLENBQUMsSUFBSUEsS0FBSSxJQUFJLENBQUMsSUFBSSxPQUFPLENBQUMsSUFBSUEsS0FBSSxJQUFJLENBQUMsSUFBSSxPQUFPLENBQUMsQ0FBQztBQUM3TyxZQUFJLEVBQUUsR0FBRyxFQUFFLE1BQU0sR0FBRyxFQUFFLE1BQU0sSUFBSSxFQUFFLElBQUksSUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxNQUFNLEdBQUcsT0FBTyxLQUFLLElBQUksSUFBSSxJQUFJLE1BQU0sQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQyxJQUFJLEdBQUcsR0FBRyxHQUFHLENBQUMsSUFBSSxHQUFHLElBQUksT0FBTyxDQUFDLEdBQUcsSUFBSSxPQUFPLENBQUMsR0FBRyxJQUFJLE9BQU8sQ0FBQyxHQUFHLEtBQUtELE1BQUssS0FBSyxJQUFJLEtBQUssS0FBSyxLQUFLLEdBQUcsR0FBRyxHQUFFLENBQUMsQ0FBQyxFQUFFLEdBQUcsS0FBSyxHQUFHLE1BQU0sR0FBRyxPQUFPLEtBQUssRUFBRSxJQUFJLElBQUksS0FBSyxHQUFHLE1BQUssR0FBRSxHQUFHLEtBQUssSUFBSSxLQUFLLEdBQUcsTUFBSyxHQUFFLEdBQUcsSUFBSVMsSUFBRyxLQUFLLEdBQUcsSUFBSUEsSUFBRyxLQUFLLEVBQUU7QUFBRyxVQUFFLEtBQUssRUFBRTtBQUFBLE1BQ3ZZO0FBQUEsSUFDRjtBQUNBLFFBQUksR0FBRztBQUFFLFFBQUUsUUFBUSxRQUFRLE1BQU0sS0FBSyxPQUFNLE9BQU8sQ0FBQyxNQUFNLElBQUksTUFBTSxJQUFJTixLQUFJQyxJQUFHLE1BQU0sRUFBRTtBQUFHLFFBQUUsSUFBSTtBQUFBLElBQUc7QUFBRSxNQUFFLElBQUk7QUFBRyxXQUFPO0FBQUEsRUFDdkg7QUFHQSxXQUFTLE1BQU0sR0FBR00sSUFBRyxHQUFHO0FBQ3RCLFVBQU0sSUFBSSxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUssR0FBRyxJQUFJLEVBQUUsS0FBSyxFQUFFLEVBQUUsT0FBTyxFQUFFLEVBQUUsUUFBUSxPQUFNLEVBQUUsSUFBSSxNQUFNLElBQUlBLEdBQUUsS0FBS0EsR0FBRSxFQUFFLE9BQU9BLEdBQUUsRUFBRSxRQUFRLE9BQU9BLEdBQUUsSUFBSSxNQUFNLElBQUksTUFBTSxDQUFDO0FBQ3BKLFVBQU0sTUFBTSxDQUFDLE1BQU07QUFBRSxZQUFNLE1BQU0sRUFBRSxNQUFNO0FBQUksYUFBTyxFQUFFLEdBQUcsTUFBTSxFQUFFLElBQUksRUFBRSxHQUFHLEdBQUcsTUFBTSxFQUFFLEtBQUssRUFBRSxHQUFHO0FBQUEsSUFBRztBQUNsRyxRQUFJLEtBQUssR0FBRztBQUFFLFlBQU0sSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLE9BQU8sRUFBRSxJQUFJVixNQUFLLEVBQUUsSUFBSSxFQUFFLElBQUksQ0FBQyxHQUFHLElBQUlBLE1BQUssRUFBRSxJQUFJLEVBQUUsSUFBSSxDQUFDLEdBQUcsTUFBTUEsTUFBSyxFQUFFLE1BQU0sRUFBRSxNQUFNLENBQUMsR0FBRyxPQUFPQSxNQUFLLEVBQUUsT0FBTyxFQUFFLE9BQU8sQ0FBQyxHQUFHLE9BQU8sRUFBRSxNQUFNO0FBQUcsVUFBSSxFQUFFLE1BQU0sRUFBRSxHQUFHO0FBQUUsY0FBTSxJQUFJLFFBQVEsRUFBRSxHQUFHLEVBQUUsR0FBRyxDQUFDO0FBQUcsVUFBRSxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLLEdBQUcsR0FBRyxLQUFLO0FBQUEsTUFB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T0FBSyxjQUFjLGNBQWMsRUFBRSxPQUFPO0FBQUcsUUFBTSxJQUFJO0FBQUcsV0FBUyxRQUFRLElBQUk7QUFBRyxPQUFLLFVBQVUsSUFBSSxRQUFRO0FBQ25OLFFBQU1DLFFBQU8sK0JBQStCLFFBQVEsQ0FBQyxHQUFHLEtBQUssaUJBQWlCLGVBQWUsQ0FBQyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxTQUFTLGNBQWMsZUFBZSxFQUFFLFFBQVEsTUFBTSxJQUFJLENBQUMsQ0FBQyxFQUFFLE9BQU8sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxNQUFNLENBQUM7QUFDaE0sUUFBTSxRQUFRLElBQUksTUFBTSxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsTUFBTTtBQUFFLFVBQU0sSUFBSSxFQUFFLHNCQUFzQixHQUFHLElBQUksRUFBRSxzQkFBc0I7QUFBRyxXQUFPLEVBQUUsUUFBUSxDQUFDLEVBQUUsV0FBVyxPQUFPLEdBQUcsRUFBRSxXQUFXLGFBQWEsRUFBRSxPQUFPLEVBQUUsSUFBSSxPQUFPLEVBQUUsTUFBTSxFQUFFLEdBQUcsYUFBYSxFQUFFLFNBQVMsRUFBRSxNQUFNLElBQUksQ0FBQyxHQUFHLEVBQUUsVUFBVSxLQUFLLFFBQVFBLE9BQU0sTUFBTSxXQUFXLENBQUMsRUFBRTtBQUFBLEVBQVUsQ0FBQyxDQUFDO0FBQzNULE9BQUssVUFBVSxPQUFPLFdBQVcsUUFBUTtBQUFHLE9BQUssT0FBTztBQUFHLFFBQU0sTUFBTTtBQUFHLFVBQVE7QUFDcEY7QUFDQSxNQUFNO0FBQUcsT0FBTyxRQUFRO0FBQU8sSUFBSSxLQUFLLFFBQU8sT0FBTyxRQUFRLEVBQUUsVUFBVSxPQUFPLE9BQU8sQ0FBQzsiLAogICJuYW1lcyI6IFsibGVycCIsICJrZXkiLCAiTGVuaXMiLCAidGFyZ2V0IiwgInRvdWNoIiwgImZpcnN0IiwgIndhaXQiLCAibG9hZCIsICJsZW5zIiwgInBhcnRzIiwgImxlbnMiLCAidHVybiIsICJjYW52YXMiLCAiVyIsICJIIiwgImNsYW1wIiwgImxlcnAiLCAiVE1QIiwgInN0YWdlIiwgIlciLCAiSCIsICJsb2FkIiwgImZpcnN0IiwgImxpdmUiLCAidHVybiIsICJycyIsICJZIiwgImh0bWwiLCAic3RpbGwiLCAiSCIsICJmbHkiLCAic3RhcnQiLCAic3RpbGwiLCAibGVuaXMiLCAiYm94IiwgImZpcnN0IiwgImVhc2UiXQp9Cg==
