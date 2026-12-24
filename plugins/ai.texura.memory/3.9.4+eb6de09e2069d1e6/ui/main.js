var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "node_modules/react/cjs/react.development.js"(exports, module) {
    "use strict";
    (function() {
      function defineDeprecationWarning(methodName, info) {
        Object.defineProperty(Component.prototype, methodName, {
          get: function() {
            console.warn(
              "%s(...) is deprecated in plain JavaScript React classes. %s",
              info[0],
              info[1]
            );
          }
        });
      }
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable)
          return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      function warnNoop(publicInstance, callerName) {
        publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
        var warningKey = publicInstance + "." + callerName;
        didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error(
          "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
          callerName,
          publicInstance
        ), didWarnStateUpdateForUnmountedComponent[warningKey] = true);
      }
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function ComponentDummy() {
      }
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function noop() {
      }
      function testStringCoercion(value) {
        return "" + value;
      }
      function checkKeyStringCoercion(value) {
        try {
          testStringCoercion(value);
          var JSCompiler_inline_result = false;
        } catch (e) {
          JSCompiler_inline_result = true;
        }
        if (JSCompiler_inline_result) {
          JSCompiler_inline_result = console;
          var JSCompiler_temp_const = JSCompiler_inline_result.error;
          var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
          JSCompiler_temp_const.call(
            JSCompiler_inline_result,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            JSCompiler_inline_result$jscomp$0
          );
          return testStringCoercion(value);
        }
      }
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
          case REACT_VIEW_TRANSITION_TYPE:
            return "ViewTransition";
        }
        if ("object" === typeof type)
          switch ("number" === typeof type.tag && console.error(
            "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
          ), type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
          return "<...>";
        try {
          var name = getComponentNameFromType(type);
          return name ? "<" + name + ">" : "<...>";
        } catch (x) {
          return "<...>";
        }
      }
      function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
      }
      function UnknownOwner() {
        return Error("react-stack-top-frame");
      }
      function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
          var getter = Object.getOwnPropertyDescriptor(config, "key").get;
          if (getter && getter.isReactWarning) return false;
        }
        return void 0 !== config.key;
      }
      function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
          specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            displayName
          ));
        }
        warnAboutAccessingKey.isReactWarning = true;
        Object.defineProperty(props, "key", {
          get: warnAboutAccessingKey,
          configurable: true
        });
      }
      function elementRefGetterWithDeprecationWarning() {
        var componentName = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
          "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
        ));
        componentName = this.props.ref;
        return void 0 !== componentName ? componentName : null;
      }
      function ReactElement(type, key, props, owner, debugStack, debugTask) {
        var refProp = props.ref;
        type = {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          props,
          _owner: owner
        };
        null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
          enumerable: false,
          get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: null
        });
        Object.defineProperty(type, "_debugStack", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
      }
      function cloneAndReplaceKey(oldElement, newKey) {
        newKey = ReactElement(
          oldElement.type,
          newKey,
          oldElement.props,
          oldElement._owner,
          oldElement._debugStack,
          oldElement._debugTask
        );
        oldElement._store && (newKey._store.validated = oldElement._store.validated);
        return newKey;
      }
      function validateChildKeys(node) {
        isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
      }
      function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      function escape(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
      }
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback) {
          invokeCallback = children;
          callback = callback(invokeCallback);
          var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
          isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + childKey
          ), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
          return 1;
        }
        invokeCallback = 0;
        childKey = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (i === children.entries && (didWarnAboutMaps || console.warn(
            "Using Maps as children is not supported. Use an array of keyed ReactElements instead."
          ), didWarnAboutMaps = true), children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var resolveDebugValue = null, rejectDebugValue = null, ioInfo = payload._ioInfo;
          null != ioInfo && (ioInfo.start = ioInfo.end = performance.now(), ioInfo.value = new Promise(function(resolve, reject) {
            resolveDebugValue = resolve;
            rejectDebugValue = reject;
          }));
          ioInfo = payload._result;
          var thenable = ioInfo();
          thenable.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 1;
                payload._result = moduleObject;
                var _ioInfo = payload._ioInfo;
                if (null != _ioInfo) {
                  _ioInfo.end = performance.now();
                  var debugValue = null == moduleObject ? void 0 : moduleObject.default;
                  resolveDebugValue(debugValue);
                  _ioInfo.value.status = "fulfilled";
                  _ioInfo.value.value = debugValue;
                }
                void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
              }
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 2;
                payload._result = error;
                var _ioInfo2 = payload._ioInfo;
                null != _ioInfo2 && (_ioInfo2.end = performance.now(), _ioInfo2.value.then(noop, noop), rejectDebugValue(error), _ioInfo2.value.status = "rejected", _ioInfo2.value.reason = error);
                void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            }
          );
          ioInfo = payload._ioInfo;
          if (null != ioInfo) {
            var displayName = thenable.displayName;
            "string" === typeof displayName && (ioInfo.name = displayName);
          }
          -1 === payload._status && (payload._status = 0, payload._result = thenable);
        }
        if (1 === payload._status)
          return ioInfo = payload._result, void 0 === ioInfo && console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?",
            ioInfo
          ), "default" in ioInfo || console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))",
            ioInfo
          ), ioInfo.default;
        throw payload._result;
      }
      function resolveDispatcher() {
        var dispatcher = ReactSharedInternals.H;
        null === dispatcher && console.error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
        return dispatcher;
      }
      function releaseAsyncTransition() {
        ReactSharedInternals.asyncTransitions--;
      }
      function startTransition(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        currentTransition._updatedFibers = /* @__PURE__ */ new Set();
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn(
            "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."
          )), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error(
            "We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."
          ), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      }
      function addTransitionType(type) {
        var transition = ReactSharedInternals.T;
        if (null !== transition) {
          var transitionTypes = transition.types;
          null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
        } else
          0 === ReactSharedInternals.asyncTransitions && console.error(
            "addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."
          ), startTransition(addTransitionType.bind(null, type));
      }
      function enqueueTask(task) {
        if (null === enqueueTaskImpl)
          try {
            var requireString = ("require" + Math.random()).slice(0, 7);
            enqueueTaskImpl = (module && module[requireString]).call(
              module,
              "timers"
            ).setImmediate;
          } catch (_err) {
            enqueueTaskImpl = function(callback) {
              false === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = true, "undefined" === typeof MessageChannel && console.error(
                "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."
              ));
              var channel = new MessageChannel();
              channel.port1.onmessage = callback;
              channel.port2.postMessage(void 0);
            };
          }
        return enqueueTaskImpl(task);
      }
      function aggregateErrors(errors) {
        return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
      }
      function popActScope(prevActQueue, prevActScopeDepth) {
        prevActScopeDepth !== actScopeDepth - 1 && console.error(
          "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "
        );
        actScopeDepth = prevActScopeDepth;
      }
      function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
        var queue = ReactSharedInternals.actQueue;
        if (null !== queue)
          if (0 !== queue.length)
            try {
              flushActQueue(queue);
              enqueueTask(function() {
                return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
              });
              return;
            } catch (error) {
              ReactSharedInternals.thrownErrors.push(error);
            }
          else ReactSharedInternals.actQueue = null;
        0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
      }
      function flushActQueue(queue) {
        if (!isFlushing) {
          isFlushing = true;
          var i = 0;
          try {
            for (; i < queue.length; i++) {
              var callback = queue[i];
              do {
                ReactSharedInternals.didUsePromise = false;
                var continuation = callback(false);
                if (null !== continuation) {
                  if (ReactSharedInternals.didUsePromise) {
                    queue[i] = callback;
                    queue.splice(0, i);
                    return;
                  }
                  callback = continuation;
                } else break;
              } while (1);
            }
            queue.length = 0;
          } catch (error) {
            queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
          } finally {
            isFlushing = false;
          }
        }
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
        isMounted: function() {
          return false;
        },
        enqueueForceUpdate: function(publicInstance) {
          warnNoop(publicInstance, "forceUpdate");
        },
        enqueueReplaceState: function(publicInstance) {
          warnNoop(publicInstance, "replaceState");
        },
        enqueueSetState: function(publicInstance) {
          warnNoop(publicInstance, "setState");
        }
      }, assign = Object.assign, emptyObject = {};
      Object.freeze(emptyObject);
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      var deprecatedAPIs = {
        isMounted: [
          "isMounted",
          "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."
        ],
        replaceState: [
          "replaceState",
          "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."
        ]
      };
      for (fnName in deprecatedAPIs)
        deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
      ComponentDummy.prototype = Component.prototype;
      deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
      deprecatedAPIs.constructor = PureComponent;
      assign(deprecatedAPIs, Component.prototype);
      deprecatedAPIs.isPureReactComponent = true;
      var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference"), ReactSharedInternals = {
        H: null,
        A: null,
        T: null,
        S: null,
        actQueue: null,
        asyncTransitions: 0,
        isBatchingLegacy: false,
        didScheduleLegacyUpdate: false,
        didUsePromise: false,
        thrownErrors: [],
        getCurrentStack: null,
        recentlyCreatedOwnerStacks: 0
      }, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
        return null;
      };
      deprecatedAPIs = {
        react_stack_bottom_frame: function(callStackForError) {
          return callStackForError();
        }
      };
      var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
      var didWarnAboutElementRef = {};
      var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(
        deprecatedAPIs,
        UnknownOwner
      )();
      var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
      var didWarnAboutMaps = false, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      }, didWarnAboutMessageChannel = false, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = false, isFlushing = false, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
        queueMicrotask(function() {
          return queueMicrotask(callback);
        });
      } : enqueueTask;
      deprecatedAPIs = Object.freeze({
        __proto__: null,
        c: function(size) {
          return resolveDispatcher().useMemoCache(size);
        }
      });
      var fnName = {
        map: mapChildren,
        forEach: function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        },
        count: function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        },
        toArray: function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        },
        only: function(children) {
          if (!isValidElement(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }
      };
      exports.Activity = REACT_ACTIVITY_TYPE;
      exports.Children = fnName;
      exports.Component = Component;
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.Profiler = REACT_PROFILER_TYPE;
      exports.PureComponent = PureComponent;
      exports.StrictMode = REACT_STRICT_MODE_TYPE;
      exports.Suspense = REACT_SUSPENSE_TYPE;
      exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
      exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports.__COMPILER_RUNTIME = deprecatedAPIs;
      exports.act = function(callback) {
        var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
        actScopeDepth++;
        var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = false;
        try {
          var result = callback();
        } catch (error) {
          ReactSharedInternals.thrownErrors.push(error);
        }
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        if (null !== result && "object" === typeof result && "function" === typeof result.then) {
          var thenable = result;
          queueSeveralMicrotasks(function() {
            didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
              "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"
            ));
          });
          return {
            then: function(resolve, reject) {
              didAwaitActCall = true;
              thenable.then(
                function(returnValue) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  if (0 === prevActScopeDepth) {
                    try {
                      flushActQueue(queue), enqueueTask(function() {
                        return recursivelyFlushAsyncActWork(
                          returnValue,
                          resolve,
                          reject
                        );
                      });
                    } catch (error$0) {
                      ReactSharedInternals.thrownErrors.push(error$0);
                    }
                    if (0 < ReactSharedInternals.thrownErrors.length) {
                      var _thrownError = aggregateErrors(
                        ReactSharedInternals.thrownErrors
                      );
                      ReactSharedInternals.thrownErrors.length = 0;
                      reject(_thrownError);
                    }
                  } else resolve(returnValue);
                },
                function(error) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(
                    ReactSharedInternals.thrownErrors
                  ), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
                }
              );
            }
          };
        }
        var returnValue$jscomp$0 = result;
        popActScope(prevActQueue, prevActScopeDepth);
        0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
          didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
            "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"
          ));
        }), ReactSharedInternals.actQueue = null);
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        return {
          then: function(resolve, reject) {
            didAwaitActCall = true;
            0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
              return recursivelyFlushAsyncActWork(
                returnValue$jscomp$0,
                resolve,
                reject
              );
            })) : resolve(returnValue$jscomp$0);
          }
        };
      };
      exports.addTransitionType = addTransitionType;
      exports.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports.cacheSignal = function() {
        return null;
      };
      exports.captureOwnerStack = function() {
        var getCurrentStack = ReactSharedInternals.getCurrentStack;
        return null === getCurrentStack ? null : getCurrentStack();
      };
      exports.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key, owner = element._owner;
        if (null != config) {
          var JSCompiler_inline_result;
          a: {
            if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(
              config,
              "ref"
            ).get) && JSCompiler_inline_result.isReactWarning) {
              JSCompiler_inline_result = false;
              break a;
            }
            JSCompiler_inline_result = void 0 !== config.ref;
          }
          JSCompiler_inline_result && (owner = getOwner());
          hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
          for (propName in config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        }
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          JSCompiler_inline_result = Array(propName);
          for (var i = 0; i < propName; i++)
            JSCompiler_inline_result[i] = arguments[i + 2];
          props.children = JSCompiler_inline_result;
        }
        props = ReactElement(
          element.type,
          key,
          props,
          owner,
          element._debugStack,
          element._debugTask
        );
        for (key = 2; key < arguments.length; key++)
          validateChildKeys(arguments[key]);
        return props;
      };
      exports.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        defaultValue._currentRenderer = null;
        defaultValue._currentRenderer2 = null;
        return defaultValue;
      };
      exports.createElement = function(type, config, children) {
        for (var i = 2; i < arguments.length; i++)
          validateChildKeys(arguments[i]);
        var propName;
        i = {};
        var key = null;
        if (null != config)
          for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = true, console.warn(
            "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform"
          )), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) i.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++)
            childArray[_i] = arguments[_i + 2];
          Object.freeze && Object.freeze(childArray);
          i.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === i[propName] && (i[propName] = childrenLength[propName]);
        key && defineKeyPropWarningGetter(
          i,
          "function" === typeof type ? type.displayName || type.name || "Unknown" : type
        );
        (propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++) ? (childArray = Error.stackTraceLimit, Error.stackTraceLimit = 10, childrenLength = Error("react-stack-top-frame"), Error.stackTraceLimit = childArray) : childrenLength = unknownOwnerDebugStack;
        return ReactElement(
          type,
          key,
          i,
          getOwner(),
          childrenLength,
          propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
      exports.createRef = function() {
        var refObject = { current: null };
        Object.seal(refObject);
        return refObject;
      };
      exports.forwardRef = function(render) {
        null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error(
          "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."
        ) : "function" !== typeof render ? console.error(
          "forwardRef requires a render function but was given %s.",
          null === render ? "null" : typeof render
        ) : 0 !== render.length && 2 !== render.length && console.error(
          "forwardRef render functions accept exactly two parameters: props and ref. %s",
          1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined."
        );
        null != render && null != render.defaultProps && console.error(
          "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?"
        );
        var elementType = { $$typeof: REACT_FORWARD_REF_TYPE, render }, ownName;
        Object.defineProperty(elementType, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name) {
            ownName = name;
            render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
          }
        });
        return elementType;
      };
      exports.isValidElement = isValidElement;
      exports.lazy = function(ctor) {
        ctor = { _status: -1, _result: ctor };
        var lazyType = {
          $$typeof: REACT_LAZY_TYPE,
          _payload: ctor,
          _init: lazyInitializer
        }, ioInfo = {
          name: "lazy",
          start: -1,
          end: -1,
          value: null,
          owner: null,
          debugStack: Error("react-stack-top-frame"),
          debugTask: console.createTask ? console.createTask("lazy()") : null
        };
        ctor._ioInfo = ioInfo;
        lazyType._debugInfo = [{ awaited: ioInfo }];
        return lazyType;
      };
      exports.memo = function(type, compare) {
        null == type && console.error(
          "memo: The first argument must be a component. Instead received: %s",
          null === type ? "null" : typeof type
        );
        compare = {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
        var ownName;
        Object.defineProperty(compare, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name) {
            ownName = name;
            type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
          }
        });
        return compare;
      };
      exports.startTransition = startTransition;
      exports.unstable_useCacheRefresh = function() {
        return resolveDispatcher().useCacheRefresh();
      };
      exports.use = function(usable) {
        return resolveDispatcher().use(usable);
      };
      exports.useActionState = function(action, initialState, permalink) {
        return resolveDispatcher().useActionState(
          action,
          initialState,
          permalink
        );
      };
      exports.useCallback = function(callback, deps) {
        return resolveDispatcher().useCallback(callback, deps);
      };
      exports.useContext = function(Context) {
        var dispatcher = resolveDispatcher();
        Context.$$typeof === REACT_CONSUMER_TYPE && console.error(
          "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"
        );
        return dispatcher.useContext(Context);
      };
      exports.useDebugValue = function(value, formatterFn) {
        return resolveDispatcher().useDebugValue(value, formatterFn);
      };
      exports.useDeferredValue = function(value, initialValue) {
        return resolveDispatcher().useDeferredValue(value, initialValue);
      };
      exports.useEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useEffect(create, deps);
      };
      exports.useEffectEvent = function(callback) {
        return resolveDispatcher().useEffectEvent(callback);
      };
      exports.useId = function() {
        return resolveDispatcher().useId();
      };
      exports.useImperativeHandle = function(ref, create, deps) {
        return resolveDispatcher().useImperativeHandle(ref, create, deps);
      };
      exports.useInsertionEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useInsertionEffect(create, deps);
      };
      exports.useLayoutEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useLayoutEffect(create, deps);
      };
      exports.useMemo = function(create, deps) {
        return resolveDispatcher().useMemo(create, deps);
      };
      exports.useOptimistic = function(passthrough, reducer) {
        return resolveDispatcher().useOptimistic(passthrough, reducer);
      };
      exports.useReducer = function(reducer, initialArg, init) {
        return resolveDispatcher().useReducer(reducer, initialArg, init);
      };
      exports.useRef = function(initialValue) {
        return resolveDispatcher().useRef(initialValue);
      };
      exports.useState = function(initialState) {
        return resolveDispatcher().useState(initialState);
      };
      exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return resolveDispatcher().useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports.useTransition = function() {
        return resolveDispatcher().useTransition();
      };
      exports.version = "19.3.0";
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    })();
  }
});

// node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/react/index.js"(exports, module) {
    "use strict";
    if (false) {
      module.exports = null;
    } else {
      module.exports = require_react_development();
    }
  }
});

// node_modules/react/cjs/react-jsx-runtime.development.js
var require_react_jsx_runtime_development = __commonJS({
  "node_modules/react/cjs/react-jsx-runtime.development.js"(exports) {
    "use strict";
    (function() {
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
          case REACT_VIEW_TRANSITION_TYPE:
            return "ViewTransition";
        }
        if ("object" === typeof type)
          switch ("number" === typeof type.tag && console.error(
            "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
          ), type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      function testStringCoercion(value) {
        return "" + value;
      }
      function checkKeyStringCoercion(value) {
        try {
          testStringCoercion(value);
          var JSCompiler_inline_result = false;
        } catch (e) {
          JSCompiler_inline_result = true;
        }
        if (JSCompiler_inline_result) {
          JSCompiler_inline_result = console;
          var JSCompiler_temp_const = JSCompiler_inline_result.error;
          var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
          JSCompiler_temp_const.call(
            JSCompiler_inline_result,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            JSCompiler_inline_result$jscomp$0
          );
          return testStringCoercion(value);
        }
      }
      function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
          return "<...>";
        try {
          var name = getComponentNameFromType(type);
          return name ? "<" + name + ">" : "<...>";
        } catch (x) {
          return "<...>";
        }
      }
      function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
      }
      function UnknownOwner() {
        return Error("react-stack-top-frame");
      }
      function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
          var getter = Object.getOwnPropertyDescriptor(config, "key").get;
          if (getter && getter.isReactWarning) return false;
        }
        return void 0 !== config.key;
      }
      function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
          specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            displayName
          ));
        }
        warnAboutAccessingKey.isReactWarning = true;
        Object.defineProperty(props, "key", {
          get: warnAboutAccessingKey,
          configurable: true
        });
      }
      function elementRefGetterWithDeprecationWarning() {
        var componentName = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
          "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
        ));
        componentName = this.props.ref;
        return void 0 !== componentName ? componentName : null;
      }
      function ReactElement(type, key, props, owner, debugStack, debugTask) {
        var refProp = props.ref;
        type = {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          props,
          _owner: owner
        };
        null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
          enumerable: false,
          get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: null
        });
        Object.defineProperty(type, "_debugStack", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
      }
      function jsxDEVImpl(type, config, maybeKey, isStaticChildren, debugStack, debugTask) {
        var children = config.children;
        if (void 0 !== children)
          if (isStaticChildren)
            if (isArrayImpl(children)) {
              for (isStaticChildren = 0; isStaticChildren < children.length; isStaticChildren++)
                validateChildKeys(children[isStaticChildren]);
              Object.freeze && Object.freeze(children);
            } else
              console.error(
                "React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead."
              );
          else validateChildKeys(children);
        if (hasOwnProperty.call(config, "key")) {
          children = getComponentNameFromType(type);
          var keys = Object.keys(config).filter(function(k) {
            return "key" !== k;
          });
          isStaticChildren = 0 < keys.length ? "{key: someKey, " + keys.join(": ..., ") + ": ...}" : "{key: someKey}";
          didWarnAboutKeySpread[children + isStaticChildren] || (keys = 0 < keys.length ? "{" + keys.join(": ..., ") + ": ...}" : "{}", console.error(
            'A props object containing a "key" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />',
            isStaticChildren,
            children,
            keys,
            children
          ), didWarnAboutKeySpread[children + isStaticChildren] = true);
        }
        children = null;
        void 0 !== maybeKey && (checkKeyStringCoercion(maybeKey), children = "" + maybeKey);
        hasValidKey(config) && (checkKeyStringCoercion(config.key), children = "" + config.key);
        if ("key" in config) {
          maybeKey = {};
          for (var propName in config)
            "key" !== propName && (maybeKey[propName] = config[propName]);
        } else maybeKey = config;
        children && defineKeyPropWarningGetter(
          maybeKey,
          "function" === typeof type ? type.displayName || type.name || "Unknown" : type
        );
        return ReactElement(
          type,
          children,
          maybeKey,
          getOwner(),
          debugStack,
          debugTask
        );
      }
      function validateChildKeys(node) {
        isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
      }
      function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      var React = require_react(), REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition"), REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference"), ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, hasOwnProperty = Object.prototype.hasOwnProperty, isArrayImpl = Array.isArray, createTask = console.createTask ? console.createTask : function() {
        return null;
      };
      React = {
        react_stack_bottom_frame: function(callStackForError) {
          return callStackForError();
        }
      };
      var specialPropKeyWarningShown;
      var didWarnAboutElementRef = {};
      var unknownOwnerDebugStack = React.react_stack_bottom_frame.bind(
        React,
        UnknownOwner
      )();
      var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
      var didWarnAboutKeySpread = {};
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.jsx = function(type, config, maybeKey) {
        var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
        if (trackActualOwner) {
          var previousStackTraceLimit = Error.stackTraceLimit;
          Error.stackTraceLimit = 10;
          var debugStackDEV = Error("react-stack-top-frame");
          Error.stackTraceLimit = previousStackTraceLimit;
        } else debugStackDEV = unknownOwnerDebugStack;
        return jsxDEVImpl(
          type,
          config,
          maybeKey,
          false,
          debugStackDEV,
          trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
      exports.jsxs = function(type, config, maybeKey) {
        var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
        if (trackActualOwner) {
          var previousStackTraceLimit = Error.stackTraceLimit;
          Error.stackTraceLimit = 10;
          var debugStackDEV = Error("react-stack-top-frame");
          Error.stackTraceLimit = previousStackTraceLimit;
        } else debugStackDEV = unknownOwnerDebugStack;
        return jsxDEVImpl(
          type,
          config,
          maybeKey,
          true,
          debugStackDEV,
          trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
    })();
  }
});

// node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    if (false) {
      module.exports = null;
    } else {
      module.exports = require_react_jsx_runtime_development();
    }
  }
});

// plugins/texura.memory/ui-src/memoryExecution.ts
function storedMemoryStep(kind, payload) {
  if (!["info", "compacting", "compaction_notice"].includes(kind) || payload?.runtimeStatus || typeof payload?.output !== "string" || !payload.output.startsWith("{")) return null;
  try {
    const { planId, step } = JSON.parse(payload.output);
    if (typeof planId !== "string" || typeof step?.name !== "string" || typeof step.status !== "string" || typeof step.reason !== "string" || !Number.isFinite(step.before) || !Number.isFinite(step.after)) return null;
    const failed = step.status === "\u5931\u8D25";
    return {
      failed,
      summary: `${step.name} \xB7 ${step.status} \xB7 ${step.before.toLocaleString()} \u2192 ${step.after.toLocaleString()} Token${failed ? " \xB7 " + step.reason : ""}`,
      overview: [payload.toolName, step.reason, `\u5019\u9009 ${step.candidates} \u9879 \xB7 \u8017\u65F6 ${step.elapsedMs} ms`].filter(Boolean).join("\n")
    };
  } catch {
    return null;
  }
}

// plugins/texura.memory/ui-src/condition-fields.jsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var stepMetrics = {
  totalTokens: "\u4E0A\u4E0B\u6587\u603B Token",
  occupancy: "\u4E0A\u4E0B\u6587\u603B Token \u5360\u7528\u7387",
  currentInput: "\u5F53\u524D\u7528\u6237\u8F93\u5165",
  fileSize: "\u5F53\u524D\u7528\u6237\u4E0A\u4F20\u7684\u6587\u4EF6\u5927\u5C0F",
  toolGroups: "\u5DE5\u5177\u8C03\u7528\u7EC4\u6570"
};
var planMetrics = {
  maxContextTokens: "\u6A21\u578B\u6700\u5927\u4E0A\u4E0B\u6587 Token",
  maxOutputTokens: "\u6A21\u578B\u6700\u5927\u8F93\u51FA Token",
  supportsImageInput: "\u6A21\u578B\u662F\u5426\u652F\u6301\u56FE\u7247\u8F93\u5165",
  currentInput: stepMetrics.currentInput,
  modelName: "\u6A21\u578B\u540D\u79F0",
  attachmentCount: "\u672C\u8F6E\u4E0A\u4F20\u9644\u4EF6\u6570",
  occupancy: stepMetrics.occupancy,
  toolGroups: stepMetrics.toolGroups
};
var numeric = { gt: "\u5927\u4E8E", gte: "\u5927\u4E8E\u6216\u7B49\u4E8E", eq: "\u7B49\u4E8E", lt: "\u5C0F\u4E8E", lte: "\u5C0F\u4E8E\u6216\u7B49\u4E8E" };
var textual = { eq: "\u7B49\u4E8E", contains: "\u5305\u542B" };
var vision = { isTrue: "\u652F\u6301\u56FE\u7247\u8F93\u5165", isFalse: "\u4E0D\u652F\u6301\u56FE\u7247\u8F93\u5165" };
var allMetrics = { ...stepMetrics, ...planMetrics };
var isText = (metric) => metric === "currentInput" || metric === "modelName";
var unit = (c) => c.metric === "occupancy" ? "%" : c.metric === "fileSize" ? " " + c.unit : "";
function newRule(metric) {
  const base = { metric, op: "gt", value: 0, text: "", fileMatch: "all", fileName: "", unit: "B" };
  if (isText(metric)) return { ...base, op: "contains" };
  if (metric === "supportsImageInput") return { ...base, op: "isTrue" };
  if (metric === "maxContextTokens") return { ...base, op: "gte", value: 32768 };
  if (metric === "maxOutputTokens") return { ...base, op: "gte", value: 4096 };
  if (metric === "totalTokens") return { ...base, value: 24e3 };
  if (metric === "fileSize") return { ...base, unit: "MB" };
  return base;
}
function conditionText(mode, rules, emptyLabel) {
  if (mode === "always" || !rules.length) return emptyLabel;
  return rules.map((c) => {
    if (c.metric === "supportsImageInput") return "\u6A21\u578B" + vision[c.op];
    const comparison = isText(c.metric) ? textual[c.op] + "\u300C" + c.text + "\u300D" : numeric[c.op] + new Intl.NumberFormat("zh-CN").format(c.value) + unit(c);
    const filter = c.metric === "fileSize" && c.fileMatch !== "all" ? "\uFF08\u6587\u4EF6\u540D" + textual[c.fileMatch] + "\u300C" + c.fileName + "\u300D\uFF09" : "";
    return allMetrics[c.metric] + filter + comparison;
  }).join(mode === "any" ? " \u6216 " : " \u4E14 ");
}
function conditionFields(React) {
  const h = React.createElement;
  const options = (map) => Object.entries(map).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value, children: label }, value));
  return function Rules({ forPlan = false, mode, rules, setMode, setRules }) {
    const metrics = forPlan ? planMetrics : stepMetrics;
    const change = (i, rule) => setRules(rules.map((c, n) => n === i ? rule : c));
    const remove = (i) => setRules(rules.filter((_, n) => n !== i));
    const modes = { all: "\u6EE1\u8DB3\u5168\u90E8", any: "\u6EE1\u8DB3\u4EFB\u4E00" };
    if (!forPlan) modes.always = "\u59CB\u7EC8\u6267\u884C";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "txm-rule-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "txm-section-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: forPlan ? "\u65B9\u6848\u547D\u4E2D\u6761\u4EF6" : "\u89E6\u53D1\u6761\u4EF6" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": forPlan ? "\u65B9\u6848\u6761\u4EF6\u7EC4\u5408" : "\u6761\u4EF6\u7EC4\u5408", value: mode, onChange: (e) => setMode(e.target.value), children: options(modes) })
      ] }),
      mode !== "always" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "txm-group", children: [
        rules.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "txm-condition", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "txm-condition-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": forPlan ? "\u65B9\u6848\u5339\u914D\u6307\u6807" : "\u89E6\u53D1\u6307\u6807", value: c.metric, onChange: (e) => change(i, newRule(e.target.value)), children: options(metrics) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "link", "aria-label": "\u79FB\u9664\u6761\u4EF6", onClick: () => remove(i), children: "\u79FB\u9664" })
          ] }),
          c.metric === "fileSize" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "txm-fields", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": "\u6587\u4EF6\u7B5B\u9009", value: c.fileMatch, onChange: (e) => change(i, { ...c, fileMatch: e.target.value }), children: options({ all: "\u5168\u90E8\u6587\u4EF6", eq: "\u6587\u4EF6\u540D\u7B49\u4E8E", contains: "\u6587\u4EF6\u540D\u5305\u542B" }) }),
            c.fileMatch !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { required: true, "aria-label": "\u7B5B\u9009\u6587\u4EF6\u540D", placeholder: "\u6587\u4EF6\u540D", value: c.fileName, onChange: (e) => change(i, { ...c, fileName: e.target.value }) })
          ] }),
          c.metric === "supportsImageInput" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": "\u56FE\u7247\u8F93\u5165\u80FD\u529B", value: c.op, onChange: (e) => change(i, { ...c, op: e.target.value }), children: options(vision) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "txm-comparison", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": "\u6BD4\u8F83\u65B9\u5F0F", value: c.op, onChange: (e) => change(i, { ...c, op: e.target.value }), children: options(isText(c.metric) ? textual : numeric) }),
            forPlan && c.metric === "currentInput" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { required: true, "aria-label": "\u5339\u914D\u6587\u672C", placeholder: "\u6B63\u6587\u6216\u6587\u4EF6\u540D", rows: "2", value: c.text, onChange: (e) => change(i, { ...c, text: e.target.value }) }) : isText(c.metric) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { required: true, "aria-label": "\u5339\u914D\u6587\u672C", placeholder: c.metric === "modelName" ? "\u6A21\u578B\u540D\u79F0" : "\u6B63\u6587\u6216\u6587\u4EF6\u540D", value: c.text, onChange: (e) => change(i, { ...c, text: e.target.value }) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { "aria-label": "\u6761\u4EF6\u6570\u503C", type: "number", required: true, min: "0", step: ["fileSize", "occupancy"].includes(c.metric) ? "any" : "1", value: c.value, onChange: (e) => change(i, { ...c, value: e.target.value === "" ? "" : e.target.valueAsNumber }) }),
            c.metric === "fileSize" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { "aria-label": "\u6587\u4EF6\u5927\u5C0F\u5355\u4F4D", value: c.unit, onChange: (e) => change(i, { ...c, unit: e.target.value }), children: ["B", "KB", "MB", "GB"].map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: u }, u)) }),
            c.metric === "occupancy" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "%" })
          ] })
        ] }, i)),
        forPlan && !rules.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "\u672A\u6DFB\u52A0\u6761\u4EF6\u65F6\uFF0C\u6309\u9002\u7528\u8303\u56F4\u5339\u914D\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "link", onClick: () => setRules([...rules, newRule(forPlan ? "maxContextTokens" : "totalTokens")]), children: "\uFF0B \u6DFB\u52A0\u6761\u4EF6" })
      ] })
    ] });
  };
}

// plugins/texura.memory/ui-src/plans.jsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
function planControls(ctx) {
  const React = ctx.react;
  const h = React.createElement;
  const Modal = ctx.dialogs.Modal;
  const Rules = conditionFields(React);
  function PlanForm({ plan, plans, defaultId, workspaces, templates, apply, remove, close }) {
    const [name, setName] = React.useState(plan?.name ?? "");
    const [scope, setScope] = React.useState(plan?.scope ?? "all");
    const [workspaceId, setWorkspace] = React.useState(plan?.workspaceId ?? "");
    const [priority, setPriority] = React.useState(plan?.priority ?? 50);
    const initial = plan ?? templates[0];
    const [matchMode, setMatchMode] = React.useState(initial.matchMode ?? "all");
    const [matchConditions, setMatchConditions] = React.useState(initial.matchConditions ?? []);
    const [template, setTemplate] = React.useState(initial.id);
    function selectTemplate(item) {
      setTemplate(item.id);
      setMatchMode(item.matchMode);
      setMatchConditions(item.matchConditions);
    }
    const [error, setError] = React.useState("");
    const [busy, setBusy] = React.useState(false);
    const isDefault = plan?.id === defaultId;
    async function submit(event) {
      event.preventDefault();
      const trimmed = name.trim();
      if (!trimmed || plans.some((p) => p.id !== plan?.id && p.name === trimmed)) {
        setError(trimmed ? "\u5DF2\u6709\u540C\u540D\u65B9\u6848\u3002" : "\u8BF7\u8F93\u5165\u65B9\u6848\u540D\u79F0\u3002");
        return;
      }
      setBusy(true);
      try {
        await apply({ name: trimmed, priority: Number(priority), scope, workspaceId: scope === "workspace" ? workspaceId : null, matchMode, matchConditions }, template);
      } catch (err) {
        setError(err.message ?? String(err));
      } finally {
        setBusy(false);
      }
    }
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Modal, { open: true, title: plan ? "\u7F16\u8F91\u65B9\u6848" : "\u65B0\u5EFA\u65B9\u6848", width: 620, mobilePresentation: "page", onClose: () => !busy && close(), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { className: "txm-form", onSubmit: submit, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { children: [
        "\u65B9\u6848\u540D\u79F0",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { autoFocus: true, required: true, maxLength: 60, value: name, onChange: (e) => setName(e.target.value) })
      ] }),
      isDefault ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u5F53\u524D\u9ED8\u8BA4\u65B9\u6848\uFF0C\u9002\u7528\u4E8E\u6CA1\u6709\u5339\u914D\u65B9\u6848\u7684\u4F1A\u8BDD\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "txm-fields", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { children: [
          "\u9002\u7528\u8303\u56F4",
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: scope, onChange: (e) => setScope(e.target.value), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "all", children: "\u5168\u90E8\u4F1A\u8BDD" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "workspace", children: "\u6307\u5B9A\u5DE5\u4F5C\u533A" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "standalone", children: "\u72EC\u7ACB\u4F1A\u8BDD" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { children: [
          "\u4F18\u5148\u7EA7",
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "number", required: true, min: "0", max: "1000", value: priority, onChange: (e) => setPriority(e.target.value) })
        ] })
      ] }),
      !isDefault && scope === "workspace" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { children: [
        "\u5DE5\u4F5C\u533A",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u5DE5\u4F5C\u533A", required: true, value: workspaceId, onChange: (e) => setWorkspace(e.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u9009\u62E9\u5DE5\u4F5C\u533A" }),
          workspaceId && !workspaces.some((w) => w.id === workspaceId) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: workspaceId, children: "\u5DE5\u4F5C\u533A\u4E0D\u53EF\u7528" }),
          workspaces.map((w) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: w.id, children: [
            w.name || w.locationLabel,
            " \xB7 ",
            w.locationLabel
          ] }, w.id))
        ] })
      ] }),
      !plan && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("fieldset", { className: "txm-templates", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("legend", { children: "\u65B9\u6848\u6A21\u677F" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: templates.map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: template === item.id ? "selected" : "", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "radio", checked: template === item.id, name: "txm-template", onChange: () => selectTemplate(item) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: item.name }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
            "\u603B\u7ED3\u4E0A\u9650 ",
            item.before.at(-1).summaryTokens.toLocaleString("zh-CN"),
            " Token"
          ] })
        ] }, item.id)) })
      ] }),
      !isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Rules, { forPlan: true, mode: matchMode, rules: matchConditions, setMode: setMatchMode, setRules: setMatchConditions }),
      error && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "alert", children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("footer", { children: [
        plan && !isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "danger", disabled: busy, onClick: remove, children: "\u5220\u9664\u65B9\u6848" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: busy, onClick: close, children: "\u53D6\u6D88" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "primary", disabled: busy, children: plan ? "\u5E94\u7528\u66F4\u6539" : "\u521B\u5EFA\u65B9\u6848" })
      ] })
    ] }) });
  }
  function Plans({ settings, workspaces, edit, update, setDefault, openWorkflow }) {
    const { defaultPlanId, plans } = settings;
    const sorted = [...plans].sort((a, b) => Number(a.id === defaultPlanId) - Number(b.id === defaultPlanId) || b.priority - a.priority || a.createdOrder - b.createdOrder || a.id.localeCompare(b.id));
    function scopeName(plan) {
      if (plan.id === defaultPlanId) return "\u515C\u5E95";
      if (plan.scope === "all") return "\u5168\u90E8\u4F1A\u8BDD";
      if (plan.scope === "standalone") return "\u72EC\u7ACB\u4F1A\u8BDD";
      const workspace = workspaces.find((w) => w.id === plan.workspaceId);
      return workspace?.name || workspace?.locationLabel || "\u5DE5\u4F5C\u533A\u4E0D\u53EF\u7528";
    }
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "txm-section", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "txm-section-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { children: "\u8BB0\u5FC6\u65B9\u6848" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u5728\u8303\u56F4\u548C\u6761\u4EF6\u5747\u5339\u914D\u7684\u65B9\u6848\u4E2D\u9009\u62E9\u4F18\u5148\u7EA7\u6700\u9AD8\u7684\u4E00\u9879\uFF0C\u65E0\u5339\u914D\u65F6\u4F7F\u7528\u9ED8\u8BA4\u65B9\u6848\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "primary", onClick: () => edit(null), children: "\uFF0B \u65B0\u5EFA\u65B9\u6848" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "txm-table-scroll", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("table", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("tr", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { children: "\u65B9\u6848" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { children: "\u9002\u7528\u8303\u56F4" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { children: "\u547D\u4E2D\u6761\u4EF6" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { children: "\u4F18\u5148\u7EA7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { children: "\u542F\u7528" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { children: "\u64CD\u4F5C" })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tbody", { children: sorted.map((plan) => {
          const fallback = plan.id === defaultPlanId;
          const conditions = fallback ? "\u2014" : conditionText(plan.matchMode, plan.matchConditions ?? [], "\u4E0D\u9650");
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("td", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "link name", onClick: () => edit(plan), children: plan.name }),
              " ",
              fallback && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "txm-badge", children: "\u9ED8\u8BA4" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: scopeName(plan) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "txm-plan-conditions", title: conditions, children: conditions }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: fallback ? "\u2014" : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                type: "number",
                className: "txm-priority",
                "aria-label": plan.name + "\u7684\u4F18\u5148\u7EA7",
                min: "0",
                max: "1000",
                defaultValue: plan.priority,
                onBlur: (e) => {
                  const n = e.target.valueAsNumber;
                  if (!Number.isInteger(n) || n < 0 || n > 1e3) e.target.value = plan.priority;
                  else if (n !== plan.priority) update({ ...plan, priority: n });
                }
              },
              plan.priority
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                className: "txm-switch",
                type: "checkbox",
                "aria-label": "\u542F\u7528\u65B9\u6848 " + plan.name,
                checked: fallback || plan.enabled,
                disabled: fallback,
                onChange: (e) => update({ ...plan, enabled: e.target.checked })
              }
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "txm-actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "link", onClick: () => openWorkflow(plan.id), children: "\u914D\u7F6E\u6B65\u9AA4" }),
              !fallback && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "link", onClick: () => setDefault(plan.id), children: "\u8BBE\u4E3A\u9ED8\u8BA4" })
            ] }) })
          ] }, plan.id);
        }) })
      ] }) })
    ] });
  }
  return { Plans, PlanForm };
}

// plugins/texura.memory/ui-src/message-fields.jsx
var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
var kinds = { foldMessages: "\u6D88\u606F\u6298\u53E0", replaceMessages: "\u6D88\u606F\u66FF\u6362", deleteMessages: "\u6D88\u606F\u5220\u9664", summarizeMessages: "\u6D88\u606F\u603B\u7ED3" };
var scopes = {
  system: "\u7CFB\u7EDF\u6D88\u606F",
  userText: "\u7528\u6237\u5386\u53F2\u6587\u672C\u8F93\u5165",
  userFile: "\u7528\u6237\u5386\u53F2\u6587\u4EF6\u8F93\u5165",
  modelInputImage: "AI\u8BFB\u5165\u7684\u56FE\u7247",
  assistantText: "AI \u5386\u53F2\u6587\u672C\u8F93\u51FA",
  assistantReasoning: "AI \u601D\u8003\u6D88\u606F",
  assistantFile: "AI \u5386\u53F2\u6587\u4EF6\u8F93\u51FA",
  toolCall: "\u5386\u53F2\u5DE5\u5177\u8C03\u7528",
  toolResult: "\u5386\u53F2\u5DE5\u5177\u8C03\u7528\u7ED3\u679C",
  currentInput: "\u5F53\u524D\u7528\u6237\u8F93\u5165"
};
var roles = { system: "\u7CFB\u7EDF", user: "\u7528\u6237", assistant: "AI" };
function messageFields(React) {
  const h = React.createElement;
  const options = (map) => Object.entries(map).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value, children: label }, value));
  function Replacements({ items, update }) {
    const edit = (i, patch) => update(items.map((m, index) => i === index ? { ...m, ...patch } : m));
    const move = (i, j) => {
      const next = [...items];
      next.splice(j, 0, next.splice(i, 1)[0]);
      update(next);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "txm-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h4", { children: "\u66FF\u6362\u6D88\u606F" }),
      items.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "txm-condition", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "txm-condition-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("select", { "aria-label": "\u7B2C" + (i + 1) + "\u6761\u89D2\u8272", value: m.role, onChange: (e) => edit(i, { role: e.target.value }), children: options(roles) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "link", "aria-label": "\u4E0A\u79FB\u66FF\u6362\u6D88\u606F", disabled: !i, onClick: () => move(i, i - 1), children: "\u2191" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "link", "aria-label": "\u4E0B\u79FB\u66FF\u6362\u6D88\u606F", disabled: i + 1 === items.length, onClick: () => move(i, i + 1), children: "\u2193" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "link", disabled: items.length === 1, onClick: () => update(items.filter((_, n) => n !== i)), children: "\u79FB\u9664" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("textarea", { "aria-label": "\u7B2C" + (i + 1) + "\u6761\u5185\u5BB9", required: true, rows: "2", value: m.text, onChange: (e) => edit(i, { text: e.target.value }) })
      ] }, i)),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "link", onClick: () => update([...items, { role: "assistant", text: "" }]), children: "\uFF0B \u6DFB\u52A0\u66FF\u6362\u6D88\u606F" })
    ] });
  }
  return { Replacements };
}

// plugins/texura.memory/ui-src/workflow.jsx
var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
var phases = { before: "\u8BF7\u6C42\u524D", after: "\u8BF7\u6C42\u540E" };
var descriptions = {
  foldMessages: "\u9010\u6761\u6298\u53E0\u9009\u4E2D\u5185\u5BB9\uFF0C\u53EF\u8C03\u6574\u8F93\u51FA\u89D2\u8272\u3002",
  replaceMessages: "\u5C06\u6240\u6709\u547D\u4E2D\u5185\u5BB9\u4E00\u6B21\u66FF\u6362\u4E3A\u6307\u5B9A\u6D88\u606F\u3002",
  deleteMessages: "\u4ECE\u6A21\u578B\u4E0A\u4E0B\u6587\u4E2D\u79FB\u9664\u547D\u4E2D\u7684\u5185\u5BB9\u3002",
  summarizeMessages: "\u5408\u5E76\u5386\u53F2\u548C\u5DF2\u6709\u603B\u7ED3\uFF0C\u5C06\u65B0\u603B\u7ED3\u63D2\u5165\u6307\u5B9A\u4F4D\u7F6E\u3002"
};
var symbols = { foldMessages: "\u2261", replaceMessages: "\u21C4", deleteMessages: "\u2212", summarizeMessages: "\u2727" };
function workflowControls(ctx) {
  const React = ctx.react;
  const h = React.createElement;
  const { Replacements } = messageFields(React);
  const Rules = conditionFields(React);
  const Modal = ctx.dialogs.Modal;
  function KindPicker({ phase, choose, close, busy }) {
    const [kind, setKind] = React.useState(phase === "before" ? "foldMessages" : "summarizeMessages");
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Modal, { open: true, title: "\u6DFB\u52A0\u6B65\u9AA4 \xB7 " + phases[phase], width: 480, onClose: close, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-form", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "txm-options", children: Object.entries(kinds).map(([id2, title]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: kind === id2 ? "selected" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "radio", name: "txm-kind", checked: kind === id2, onChange: () => setKind(id2) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: descriptions[id2] })
      ] }, id2)) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("footer", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { disabled: busy, onClick: close, children: "\u53D6\u6D88" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { disabled: busy, className: "primary", onClick: () => choose(kind), children: "\u914D\u7F6E\u6B65\u9AA4" })
      ] })
    ] }) });
  }
  function StepEditor({ phase, original, models, promptTemplates, summaryPositions, thinkingLevels, thinkingProfiles, apply, close }) {
    const [step, setStep] = React.useState(original);
    const [tools, setTools] = React.useState(original.tools.join("\uFF0C"));
    const [error, setError] = React.useState("");
    const set = (key, value) => setStep((prev) => ({ ...prev, [key]: value }));
    const fold = step.kind === "foldMessages";
    const hasText = step.scopes.some((s) => !["userFile", "assistantFile", "modelInputImage"].includes(s));
    const hasTools = step.scopes.some((s) => s === "toolCall" || s === "toolResult");
    const enabledLevels = (modelId) => {
      const levels2 = thinkingProfiles[modelId]?.levels;
      return levels2?.length ? thinkingLevels.filter((level) => levels2.includes(level.id)) : thinkingLevels;
    };
    const levels = enabledLevels(step.modelId);
    const thinkingDisabled = step.summaryThinkingDisabled ?? true;
    function changeSummaryModel(modelId) {
      const next = enabledLevels(modelId);
      setStep((prev) => ({
        ...prev,
        modelId,
        summaryThinkingDisabled: next.length ? prev.summaryThinkingDisabled : true,
        summaryThinkingLevel: next.some((level) => level.id === prev.summaryThinkingLevel) ? prev.summaryThinkingLevel : null
      }));
    }
    function integer(key, label, min, max) {
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
        label,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "input",
          {
            type: "number",
            required: true,
            min,
            max,
            value: step[key],
            onChange: (e) => set(key, e.target.value === "" ? "" : e.target.valueAsNumber)
          }
        )
      ] });
    }
    function submit(e) {
      e.preventDefault();
      if (!step.name.trim() || !step.scopes.length) {
        setError("\u8BF7\u8F93\u5165\u6B65\u9AA4\u540D\u79F0\uFF0C\u5E76\u9009\u62E9\u81F3\u5C11\u4E00\u4E2A\u5904\u7406\u8303\u56F4\u3002");
        return;
      }
      apply({
        ...step,
        name: step.name.trim(),
        conditions: step.mode === "always" ? [] : step.conditions,
        start: hasText ? step.start : original.start,
        end: hasText ? step.end : original.end,
        tools: [...new Set(tools.split(/[,，\n]/u).map((t) => t.trim()).filter(Boolean))]
      });
    }
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "aside",
      {
        role: "dialog",
        "aria-label": "\u914D\u7F6E" + kinds[step.kind],
        className: "txm-drawer",
        onKeyDown: (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("small", { children: [
                phases[phase],
                " \xB7 ",
                kinds[step.kind]
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: original.name })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { "aria-label": "\u5173\u95ED\u6B65\u9AA4\u914D\u7F6E", onClick: close, children: "\xD7" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("form", { className: "txm-form", onSubmit: submit, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
              "\u6B65\u9AA4\u540D\u79F0",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { autoFocus: true, required: true, maxLength: 100, value: step.name, onChange: (e) => set("name", e.target.value) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("fieldset", { className: "txm-scopes", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("legend", { children: "\u5904\u7406\u8303\u56F4" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { children: Object.entries(scopes).map(([id2, label]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: step.scopes.includes(id2), onChange: (e) => set("scopes", e.target.checked ? [...step.scopes, id2] : step.scopes.filter((s) => s !== id2)) }),
                label
              ] }, id2)) })
            ] }),
            integer("keepRecent", "\u4FDD\u7559\u6700\u540E N \u7EC4\u6D88\u606F", 0, 2147483647),
            fold && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-group", children: [
              hasText && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-fields", children: [
                  integer("start", "\u4FDD\u7559\u8D77\u59CB\u4F4D\u7F6E\uFF08\u5B57\u7B26\uFF09", 1, 2147483647),
                  integer("end", "\u4FDD\u7559\u7ED3\u675F\u4F4D\u7F6E\uFF08\u5B57\u7B26\uFF09", step.start || 1, 2147483647)
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: "\u4ECE\u7B2C 1 \u4E2A\u5B57\u7B26\u5F00\u59CB\u8BA1\u6570\uFF0C\u5305\u542B\u8D77\u6B62\u4F4D\u7F6E\u3002\u586B 1\u20131000 \u53EF\u4FDD\u7559\u524D 1000 \u4E2A\u5B57\u7B26\u3002" })
              ] }),
              hasTools && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u5DE5\u5177\u7B5B\u9009",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { placeholder: "\u5168\u90E8\u5DE5\u5177\uFF0C\u591A\u4E2A\u7528\u9017\u53F7\u5206\u9694", value: tools, onChange: (e) => setTools(e.target.value) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u6298\u53E0\u8F93\u51FA\u89D2\u8272",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("select", { "aria-label": "\u6298\u53E0\u8F93\u51FA\u89D2\u8272", value: step.foldRole, onChange: (e) => set("foldRole", e.target.value), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "original", children: "\u4FDD\u7559\u539F\u89D2\u8272" }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "assistant", children: "\u6539\u4E3A AI" })
                ] })
              ] }),
              step.foldRole === "assistant" && step.scopes.includes("toolCall") && step.scopes.includes("toolResult") && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "txm-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: step.joinTools, onChange: (e) => set("joinTools", e.target.checked) }),
                "\u62FC\u63A5\u540C\u4E00\u6B21\u5DE5\u5177\u8C03\u7528\u548C\u7ED3\u679C"
              ] })
            ] }),
            step.kind === "replaceMessages" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Replacements, { items: step.replacements, update: (list) => set("replacements", list) }),
            step.kind === "summarizeMessages" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-group", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u603B\u7ED3\u63D2\u5165\u4F4D\u7F6E",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("select", { value: step.summaryPosition ?? summaryPositions[0].id, onChange: (e) => set("summaryPosition", e.target.value), children: summaryPositions.map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: p.id, children: p.name }, p.id)) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u603B\u7ED3\u6CE8\u5165\u89D2\u8272",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("select", { "aria-label": "\u603B\u7ED3\u6CE8\u5165\u89D2\u8272", value: step.summaryRole ?? "user", onChange: (e) => set("summaryRole", e.target.value), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "user", children: "\u7528\u6237" }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "system", children: "\u7CFB\u7EDF" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: "\u65B0\u603B\u7ED3\u66FF\u6362\u65E7\u603B\u7ED3\u5E76\u79FB\u9664\u5DF2\u603B\u7ED3\u7684\u5386\u53F2\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u603B\u7ED3\u6A21\u578B",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("select", { "aria-label": "\u603B\u7ED3\u6A21\u578B", value: step.modelId, onChange: (e) => changeSummaryModel(e.target.value), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: "\u8DDF\u968F\u5F53\u524D\u8BF7\u6C42\u6A21\u578B" }),
                  step.modelId && !models.some((m) => m.id === step.modelId) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: step.modelId, children: "\u5DF2\u914D\u7F6E\u7684\u6A21\u578B\u4E0D\u53EF\u7528" }),
                  models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("option", { value: m.id, children: [
                    m.name || m.model || m.id,
                    m.providerName ? " \xB7 " + m.providerName : ""
                  ] }, m.id))
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "txm-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: thinkingDisabled,
                    disabled: thinkingDisabled && !levels.length,
                    onChange: (e) => set("summaryThinkingDisabled", e.target.checked)
                  }
                ),
                "\u5173\u95ED\u601D\u8003"
              ] }),
              !thinkingDisabled && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u601D\u8003\u7EA7\u522B",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "select",
                  {
                    "aria-label": "\u601D\u8003\u7EA7\u522B",
                    value: step.summaryThinkingLevel ?? "",
                    onChange: (e) => set("summaryThinkingLevel", e.target.value || null),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "", children: "\u81EA\u52A8\uFF08\u6309\u603B\u7ED3\u6A21\u578B\uFF09" }),
                      step.summaryThinkingLevel && !levels.some((l) => l.id === step.summaryThinkingLevel) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: step.summaryThinkingLevel, disabled: true, children: "\u5DF2\u9009\u7EA7\u522B\u4E0D\u53EF\u7528" }),
                      levels.map((l) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: l.id, children: l.name }, l.id))
                    ]
                  }
                )
              ] }),
              !levels.length && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: "\u8BE5\u6A21\u578B\u6863\u6848\u53EA\u63D0\u4F9B\u5173\u95ED\u601D\u8003\u3002" }),
              integer("summaryTokens", "\u603B\u7ED3\u8F93\u51FA\u6700\u5927 Token", 1, 32768),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u63D0\u793A\u8BCD\u6A21\u677F",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("select", { "aria-label": "\u63D0\u793A\u8BCD\u6A21\u677F", value: step.promptTemplate, onChange: (e) => set("promptTemplate", e.target.value), children: [
                  promptTemplates.map((t) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: t.id, children: t.name }, t.id)),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: "custom", children: "\u81EA\u5B9A\u4E49" })
                ] })
              ] }),
              step.promptTemplate === "custom" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                "\u81EA\u5B9A\u4E49\u63D0\u793A\u8BCD",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("textarea", { required: true, rows: "3", value: step.instructions, onChange: (e) => set("instructions", e.target.value) })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Rules, { mode: step.mode, rules: step.conditions, setMode: (mode) => set("mode", mode), setRules: (rules) => set("conditions", rules) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "txm-inline", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { className: "txm-switch", type: "checkbox", checked: step.enabled, onChange: (e) => set("enabled", e.target.checked) }),
              "\u542F\u7528\u6B65\u9AA4"
            ] }),
            error && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { role: "alert", children: error }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("footer", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", onClick: close, children: "\u53D6\u6D88" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "primary", children: "\u5E94\u7528\u6B65\u9AA4" })
            ] })
          ] })
        ]
      }
    );
  }
  function Workflow({ settings, plan, select, change, start, edit, drawer }) {
    const [menu, setMenu] = React.useState(null);
    const drag = React.useRef(null);
    function move(phase, from, to) {
      if (to < 0 || to >= plan[phase].length || from === to) return;
      const steps = [...plan[phase]];
      steps.splice(to, 0, steps.splice(from, 1)[0]);
      change({ ...plan, [phase]: steps });
      setMenu(null);
    }
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-flow-layout" + (drawer ? " editing" : ""), children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "txm-section txm-flow", inert: drawer ? true : void 0, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-flow-select", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
            "\u5F53\u524D\u7F16\u8F91\u65B9\u6848 ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("select", { "aria-label": "\u5F53\u524D\u7F16\u8F91\u65B9\u6848", value: plan.id, onChange: (e) => {
              select(e.target.value);
              setMenu(null);
            }, children: settings.plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: p.id, children: p.name }, p.id)) })
          ] }),
          plan.id === settings.defaultPlanId ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "txm-badge", children: "\u9ED8\u8BA4\u65B9\u6848" }) : !plan.enabled && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "txm-badge", children: "\u65B9\u6848\u5DF2\u505C\u7528" })
        ] }),
        Object.entries(phases).map(([phase, title]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          phase === "after" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "txm-model-node", children: "\u2193\u3000\u6A21\u578B\u8BF7\u6C42" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "txm-phase", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "txm-phase-icon", "aria-hidden": "true", children: phase === "before" ? "\u21B3" : "\u21B2" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: title }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: phase === "before" ? "\u5728\u6A21\u578B\u8BF7\u6C42\u53D1\u51FA\u524D\u5904\u7406\u4E0A\u4E0B\u6587\u3002" : "\u54CD\u5E94\u6C47\u603B\u540E\u5904\u7406\u4E0A\u4E0B\u6587\uFF0C\u4F9B\u540E\u7EED\u8BF7\u6C42\u4F7F\u7528\u3002" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("small", { children: [
                plan[phase].length,
                " \u4E2A\u6B65\u9AA4"
              ] })
            ] }),
            plan[phase].map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "div",
              {
                className: "txm-step",
                onDragOver: (e) => {
                  if (drag.current?.phase === phase) e.preventDefault();
                },
                onDrop: (e) => {
                  e.preventDefault();
                  if (drag.current?.phase === phase) move(phase, drag.current.index, i);
                  drag.current = null;
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                    "span",
                    {
                      className: "txm-grip",
                      draggable: true,
                      onDragStart: (e) => {
                        drag.current = { phase, index: i };
                        e.dataTransfer.setData("text/plain", step.id);
                      },
                      onDragEnd: () => {
                        drag.current = null;
                      },
                      "aria-hidden": "true",
                      children: "\u283F"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "txm-kind " + (step.kind === "foldMessages" ? "fold" : ""), "aria-hidden": "true", children: symbols[step.kind] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "txm-step-name", onClick: () => {
                    setMenu(null);
                    edit(phase, step);
                  }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: step.name }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: conditionText(step.mode, step.conditions, "\u59CB\u7EC8\u6267\u884C") })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                    "input",
                    {
                      className: "txm-switch",
                      type: "checkbox",
                      "aria-label": "\u542F\u7528" + step.name,
                      checked: step.enabled,
                      onChange: (e) => change({ ...plan, [phase]: plan[phase].map((s) => s.id === step.id ? { ...s, enabled: e.target.checked } : s) })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "link", "aria-label": step.name + "\u7684\u64CD\u4F5C", "aria-expanded": menu === step.id, onClick: () => setMenu(menu === step.id ? null : step.id), children: "\u22EF" }),
                  menu === step.id && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "txm-row-actions", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { onClick: () => edit(phase, step), children: "\u7F16\u8F91" }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { disabled: !i, onClick: () => move(phase, i, i - 1), children: "\u4E0A\u79FB" }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { disabled: i + 1 === plan[phase].length, onClick: () => move(phase, i, i + 1), children: "\u4E0B\u79FB" }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { onClick: () => {
                      const copy = { ...structuredClone(step), id: crypto.randomUUID(), name: step.name.slice(0, 96) + " \u526F\u672C" };
                      const list = [...plan[phase]];
                      list.splice(i + 1, 0, copy);
                      change({ ...plan, [phase]: list });
                      setMenu(null);
                    }, children: "\u590D\u5236" }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { onClick: () => {
                      change({ ...plan, [phase]: plan[phase].filter((s) => s.id !== step.id) });
                      setMenu(null);
                    }, children: "\u5220\u9664" })
                  ] })
                ]
              },
              step.id
            )),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "link txm-add", onClick: () => {
              setMenu(null);
              start(phase);
            }, children: "\uFF0B \u6DFB\u52A0\u6B65\u9AA4" })
          ] })
        ] }, phase))
      ] }),
      drawer
    ] });
  }
  return { KindPicker, StepEditor, Workflow };
}

// plugins/texura.memory/ui-src/main.jsx
var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
var uiApiVersion = 2;
var id = "ai.texura.memory";
var tabs = { plans: "\u65B9\u6848\u7BA1\u7406", workflow: "\u5DE5\u4F5C\u6D41" };
function activate(ctx) {
  const React = ctx.react;
  const h = React.createElement;
  const call = (name, args = {}) => ctx.core.invoke(id + "." + name, args);
  const { Plans, PlanForm } = planControls(ctx);
  const { KindPicker, StepEditor, Workflow } = workflowControls(ctx);
  const styles = ctx.ui.styles.register({ path: "ui/style.css" });
  function Page({ onDirtyChange }) {
    const [catalog, setCatalog] = React.useState(null);
    const [draft, setDraft] = React.useState(null);
    const [selected, select] = React.useState("");
    const [tab, setTab] = React.useState("plans");
    const [dialog, setDialog] = React.useState(null);
    const [editor, setEditor] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState("");
    const [attempt, setAttempt] = React.useState(0);
    const dirty = Boolean(catalog && draft !== catalog.settings);
    React.useEffect(() => {
      let active = true;
      call("open").then((data) => {
        if (!active) return;
        setCatalog(data);
        setDraft(data.settings);
        select(data.settings.defaultPlanId);
        setError("");
      }).catch((err) => {
        if (active) setError(err.message ?? String(err));
      });
      return () => {
        active = false;
      };
    }, [attempt]);
    React.useEffect(() => {
      onDirtyChange?.(dirty || Boolean(editor || dialog));
    }, [onDirtyChange, dirty, editor, dialog]);
    React.useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);
    function reload() {
      setCatalog(null);
      setDraft(null);
      setDialog(null);
      setEditor(null);
      setAttempt((n) => n + 1);
    }
    async function save() {
      setBusy(true);
      setError("");
      try {
        const settings = await call("save", { settings: draft });
        setCatalog({ ...catalog, settings });
        setDraft(settings);
        ctx.ui.toast.show("success", "\u8BB0\u5FC6\u65B9\u6848\u5DF2\u4FDD\u5B58");
      } catch (err) {
        setError(err.message ?? String(err));
      } finally {
        setBusy(false);
      }
    }
    async function discard() {
      if (await ctx.dialogs.confirm({ title: "\u653E\u5F03\u8349\u7A3F\u5E76\u91CD\u65B0\u8F7D\u5165\uFF1F", description: "\u5C06\u8F7D\u5165\u6700\u65B0\u4FDD\u5B58\u7684\u65B9\u6848\u3002", confirmLabel: "\u91CD\u65B0\u8F7D\u5165" })) reload();
    }
    function updatePlan(plan2) {
      setDraft((prev) => ({ ...prev, plans: prev.plans.map((p) => p.id === plan2.id ? plan2 : p) }));
    }
    async function applyPlan(values, template) {
      if (dialog.plan) updatePlan({ ...dialog.plan, ...values });
      else {
        const plan2 = {
          ...await call("newPlan", { template, name: values.name }),
          ...values,
          createdOrder: Math.max(...draft.plans.map((p) => p.createdOrder)) + 1
        };
        setDraft((prev) => ({ ...prev, plans: [...prev.plans, plan2] }));
        select(plan2.id);
        setTab("workflow");
      }
      setDialog(null);
    }
    async function removePlan() {
      const plan2 = dialog.plan;
      if (plan2.id === draft.defaultPlanId) return;
      if (!await ctx.dialogs.confirm({ title: "\u5220\u9664\u65B9\u6848", description: "\u5220\u9664\u300C" + plan2.name + "\u300D\u53CA\u5176\u6B65\u9AA4\uFF1F", confirmLabel: "\u5220\u9664", variant: "danger" })) return;
      setDraft((prev) => ({ ...prev, plans: prev.plans.filter((p) => p.id !== plan2.id) }));
      if (selected === plan2.id) select(draft.defaultPlanId);
      setDialog(null);
    }
    async function chooseStep(kind) {
      setBusy(true);
      try {
        const step = await call("newStep", { kind });
        setEditor({ phase: dialog.phase, step });
        setDialog(null);
      } catch (err) {
        setDialog(null);
        setError(err.message ?? String(err));
      } finally {
        setBusy(false);
      }
    }
    if (!catalog || !draft) return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "txm txm-section", children: error ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { role: "alert", children: [
      error,
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { onClick: reload, children: "\u91CD\u65B0\u8F7D\u5165" })
    ] }) : "\u6B63\u5728\u8F7D\u5165\u8BB0\u5FC6\u65B9\u6848\u2026" });
    const plan = draft.plans.find((p) => p.id === selected) ?? draft.plans.find((p) => p.id === draft.defaultPlanId);
    function applyStep(step) {
      const list = plan[editor.phase];
      updatePlan({ ...plan, [editor.phase]: list.some((s) => s.id === step.id) ? list.map((s) => s.id === step.id ? step : s) : [...list, step] });
      setEditor(null);
    }
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "txm", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("fieldset", { className: "txm-page", disabled: busy, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "txm-top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "\u6309\u4F1A\u8BDD\u5E94\u7528\u8BB0\u5FC6\u65B9\u6848\uFF0C\u5904\u7406\u6A21\u578B\u8BF7\u6C42\u524D\u540E\u7684\u6D88\u606F\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "txm-actions", children: [
            dirty && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { disabled: Boolean(editor), onClick: discard, children: "\u653E\u5F03\u66F4\u6539" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "primary", disabled: !dirty || Boolean(editor), onClick: save, children: busy ? "\u5904\u7406\u4E2D\u2026" : "\u4FDD\u5B58\u914D\u7F6E" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "txm-visibility", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "txm-switch",
              type: "checkbox",
              checked: draft.hideRoutineSteps ?? true,
              disabled: Boolean(editor),
              onChange: (e) => setDraft({ ...draft, hideRoutineSteps: e.target.checked })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u9690\u85CF\u4F1A\u8BDD\u4E2D\u7684\u5E38\u89C4\u8BB0\u5FC6\u6B65\u9AA4" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: "\u5F00\u542F\u540E\uFF0C\u6240\u6709\u65B9\u6848\u4EC5\u663E\u793A\u5931\u8D25\u63D0\u793A" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("nav", { className: "txm-tabs", "aria-label": "\u8BB0\u5FC6\u7BA1\u7406\u89C6\u56FE", children: [
          Object.entries(tabs).map(([key, title]) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { "aria-current": key === tab ? "page" : void 0, disabled: Boolean(editor), onClick: () => setTab(key), children: title }, key)),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: dirty ? "\u6709\u672A\u4FDD\u5B58\u7684\u66F4\u6539" : "\u6240\u6709\u66F4\u6539\u5DF2\u4FDD\u5B58" })
        ] }),
        error && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "txm-message", role: "alert", children: [
          error,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { onClick: dirty ? discard : reload, children: "\u91CD\u65B0\u8F7D\u5165" })
        ] }),
        tab === "plans" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          Plans,
          {
            settings: draft,
            workspaces: catalog.workspaces,
            edit: (p) => setDialog({ type: "plan", plan: p }),
            update: updatePlan,
            setDefault: (defaultPlanId) => setDraft({ ...draft, defaultPlanId }),
            openWorkflow: (key) => {
              select(key);
              setTab("workflow");
            }
          }
        ),
        tab === "workflow" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          Workflow,
          {
            settings: draft,
            plan,
            select,
            change: updatePlan,
            start: (phase) => setDialog({ type: "kind", phase }),
            edit: (phase, step) => setEditor({ phase, step }),
            drawer: editor && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              StepEditor,
              {
                original: editor.step,
                phase: editor.phase,
                models: catalog.models,
                promptTemplates: catalog.promptTemplates,
                summaryPositions: catalog.summaryPositions,
                thinkingLevels: catalog.thinkingLevels,
                thinkingProfiles: catalog.thinkingProfiles,
                apply: applyStep,
                close: () => setEditor(null)
              },
              editor.step.id
            )
          }
        )
      ] }),
      dialog?.type === "plan" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        PlanForm,
        {
          plan: dialog.plan,
          plans: draft.plans,
          defaultId: draft.defaultPlanId,
          workspaces: catalog.workspaces,
          templates: catalog.builtInPlans,
          close: () => setDialog(null),
          apply: applyPlan,
          remove: removePlan
        }
      ),
      dialog?.type === "kind" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(KindPicker, { phase: dialog.phase, busy, close: () => !busy && setDialog(null), choose: chooseStep })
    ] });
  }
  const page = ctx.ui.pages.register({
    id: id + ".settings",
    title: "Texura\u8BB0\u5FC6",
    scopes: ["global"],
    layout: { host: "settings.categories" },
    component: Page
  });
  function ArchivedStep({ context }) {
    const item = context.item;
    const step = storedMemoryStep(item?.kind, item?.payload);
    if (!step) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: step.failed ? "runtime-row-error" : void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("summary", { children: step.summary }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("pre", { children: step.overview })
    ] });
  }
  const archived = ctx.ui.contribute({
    id: id + ".archived-step",
    target: { component: "conversation.runtime-event" },
    operations: [{ op: "add", slot: "after", view: ArchivedStep }]
  });
  return () => {
    archived?.();
    page?.();
    styles?.();
  };
}
export {
  activate,
  uiApiVersion
};
/*! Bundled license information:

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.development.js:
  (**
   * @license React
   * react-jsx-runtime.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
