/** #region 同步池 */
class Pool {
  static Create(funcs, max = 100, warm_up = 0, wasteInjectionEnabled = true) {
    let inst = new Pool(funcs, max, wasteInjectionEnabled);
    inst.WarmUp(warm_up);
    return inst;
  }

  create = null; // 创建方法，不可为空，必须为同步，不要包含上下文，必须返回对象
  dispose = null; // 释放方法，可以为空，必须为同步，不要包含上下文

  init = null; // 初始化方法，可以为空，必须为同步，不要包含上下文
  recycle = null; // 回收方法，可以为空，必须为同步，不要包含上下文

  list = null; // 缓存列表
  max = 100; // 最多容纳个数

  wasteInjectionEnabled = true; // 是否允许往对象中注入回收方法

  Count = 0; // 当前个数

  constructor(funcs, max = 100, wasteInjectionEnabled = true) {
    let { create, dispose, init, recycle } = funcs || {};
    if (!create) throw new Error("缺少必要参数")
    if (isNaN(max)
      || (typeof create !== "function")
      || (dispose && typeof dispose !== "function")
      || (init && typeof init !== "function")
      || (recycle && typeof recycle !== "function"))
      throw new Error("参数格式错误")

    this.create = create;
    this.dispose = dispose;
    this.init = init;
    this.recycle = recycle;
    this.max = Math.max(max, 0);
    this.wasteInjectionEnabled = !!wasteInjectionEnabled;

    Object.defineProperties(this, {
      Count: {
        get() {
          if (!this.list) return 0;
          return this.list.length;
        }
      }
    })
  }

  WarmUp(num) {
    if (!num) return;
    if (!this.list) this.list = [];
    num = Math.max(Math.min(this.max - this.list.length, num), 0);
    if (!num) return;
    for (let i=0; i<num; i++) {
      let obj = this.create();
      this.list.push(obj);
      if (this.init) this.init(obj);
    }
  }
  Get() {
    if (!this.list) this.list = [];
    let obj = this.list.pop();
    if (!obj) obj = this.create();
    if (this.init) this.init(obj);

    // 将回收方法注入到对象中
    if (this.wasteInjectionEnabled && !obj.$Waste)
      obj.$Waste = this.Waste.bind(this, obj);

    return obj;
  }
  Waste(obj) {
    if (!this.list) this.list = [];
    if (this.list.length >= this.max) {
      if (this.recycle) this.recycle(obj);
      if (this.dispose) this.dispose(obj);
      return;
    }
    this.list.push(obj);
    if (this.recycle) this.recycle(obj);
  }
  Clear() {
    if (!this.list) return;
    for (let i=this.Count-1; i>=0; i--) {
      let obj = this.list.pop();
      if (this.recycle) this.recycle(obj);
      if (this.dispose) this.dispose(obj);
    }
    this.list = null;
  }
}
/** #endregion */

/** #region 异步池 */
class AsyncPool extends Pool {
  static Create(funcs, max = 100, warm_up = 0, wasteInjectionEnabled = true) {
    let inst = new AsyncPool(funcs, max, wasteInjectionEnabled);
    return Promise.resolve()
      .then(() => {
        return inst.WarmUp(warm_up);
      }).then(() => {
        return inst;
      });
  }

  lock = false; // 锁，除了get方法之外都需要上锁
  onUnlock = null; // 解锁列表
  invoke(func, ...params) {
    return new Promise((resolve, reject) => {
      if (this.lock) {
        if (!this.onUnlock) this.onUnlock = [];
        this.onUnlock.push((function() {
          return this.invoke(func, ...params)
            .then((res) => resolve(res))
            .catch((err) => reject(err))
        }).bind(this));
        return;
      }
      console.log("上锁", this.onUnlock && this.onUnlock.length);
      this.lock = true;
      func(...params)
        .then((res) => resolve(res))
        .catch((err) => reject(err))
        .finally(() => this.unlock())
    })
  }
  unlock() {
    console.log("解锁", this.onUnlock && this.onUnlock.length);
    this.lock = false;
    if (!this.onUnlock) return;
    let func = this.onUnlock.shift();
    if (!func) return;
    return func();
  }

  WarmUp(num) {
    return this.invoke(this.warmUp.bind(this), num);
  }
  warmUp(num) {
    return Promise.resolve()
      .then(() => {
        if (!this.list) this.list = [];
        num = Math.max(Math.min(this.max - this.list.length, num), 0);
        if (!num) return;
        let createPromises = [];
        for (let i=0; i<num; i++) {
          createPromises.push(this.create())
        }
        return Promise.all(createPromises)
          .then((objs) => {
            let initPromises = [];
            for (let i=0; i<num; i++) {
              let obj = objs[i];
              this.list.push(obj);
              if (this.init) {
                initPromises.push(this.init(obj));
              }
            }
            if (!initPromises.length) return;
            return Promise.all(initPromises);
          })
      })
  }

  Get() {
    return this.get();
  }
  get() {
    return Promise.resolve()
      .then(() => {
        if (!this.list) this.list = [];
        let obj = this.list.pop();
        if (!obj) return this.create();
        return obj;
      })
      .then((obj) => {

        // 将回收方法注入到对象中
        if (this.wasteInjectionEnabled && !obj.$Waste)
          obj.$Waste = this.Waste.bind(this, obj);

        if (this.init) return this.init(obj).then(() => { return obj });
        return obj;
      })
  }

  Waste(obj) {
    return this.invoke(this.waste.bind(this), obj);
  }
  waste(obj) {
    return Promise.resolve()
      .then(() => {
        if (!this.list) this.list = [];
        if (this.list.length >= this.max) {
          return Promise.resolve()
            .then(() => {
              if (this.recycle) return this.recycle(obj);
            }).then(() => {
              if (this.dispose) return this.dispose(obj);
            });
        }
        this.list.push(obj);
        if (this.recycle) return this.recycle(obj);
      })
  }

  Clear() {
    return this.invoke(this.clear.bind(this));
  }
  clear() {
    return Promise.resolve()
      .then(() => {
        if (!this.list) return;
        let promises = [];
        for (let i=this.Count-1; i>=0; i--) {
          let obj = this.list.pop();
          if (obj) continue;
          promises.push(Promise.resolve()
            .then(() => {
              if (this.recycle) return this.recycle(obj);
            }).then(() => {
              if (this.dispose) return this.dispose(obj);
            })
          );
        }
        this.list = null;
        return Promise.all(promises);
      })
  }
}
/** #endregion */
