<template>
  <div class="main-square">
    <div ref="hostRef" class="stage"></div>

    <transition name="fade">
      <div v-if="!ready" class="loading-mask">
        <template v-if="errorMsg">
          <p class="loading-title">场景加载失败</p>
          <p class="loading-msg">{{ errorMsg }}</p>
        </template>
        <template v-else>
          <p class="loading-title">正在加载主广场场景</p>
          <div class="loading-bar"><span :style="{ width: progress + '%' }"></span></div>
          <p class="loading-msg">{{ progress }}%</p>
        </template>
      </div>
    </transition>

    <template v-if="ready">
      <div class="hint">点击地面移动 · 拖动旋转视角 · 滚轮缩放 · 点击广告牌或数字人互动</div>
      <div class="button_list">
        <img :src="audioOffIcon" v-show="!musicOn" @click="toggleMusic" />
        <img :src="audioOnIcon" v-show="musicOn" @click="toggleMusic" />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';

const ENGINE_KEY = '__mainSquareEngine';

const ENGINE_CLASSES = [
  'Pool', 'AsyncPool', 'MapAnimation', 'SceneManager', 'BasePlayer', 'ClothesPlayer',
  'NetPlayer', 'NetClothes', 'MouseRay', 'NetManager', 'NetWork', 'RayNavigation',
  'PlayerSelect', 'Opelement', 'CryptoJS', 'BoxPoint', 'baseSpace', 'Editor', 'Run',
];

const resolveUrl = (path) => new URL(path, document.baseURI).href;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const audioOffIcon = resolveUrl('3d-metaverse-main-square/images/home/icon-audio-off-btn.png');
const audioOnIcon = resolveUrl('3d-metaverse-main-square/images/home/icon-audio-on-btn.png');

function getEngine() {
  if (!window[ENGINE_KEY]) {
    window[ENGINE_KEY] = {
      state: 'idle', // idle | loading | ready | error
      error: '',
      player: null,
      promise: null,
      music: { audio: null, playing: false },
    };
  }
  return window[ENGINE_KEY];
}

function getMusicAudio(engine) {
  if (!engine.music.audio) {
    const audio = new Audio(resolveUrl('3d-metaverse-main-square/music/backgroundMusic.mp3'));
    audio.loop = true;
    audio.volume = 1;
    engine.music.audio = audio;
  }
  return engine.music.audio;
}

function setMusicPlaying(engine, status) {
  engine.music.playing = status;
  const audio = getMusicAudio(engine);
  if (status) {
    try {
      const task = audio.play();
      if (task && task.catch) task.catch(() => {});
    } catch (err) {
      // 浏览器自动播放限制：用户点击音乐开关后即可正常播放
    }
  } else {
    audio.pause();
  }
}

function applyShims() {
  // 离线单人模式：$get_room_allocation / $decryptGcm / $env 保持 undefined，引擎即不连多人也不请求分房
  window.$encryptGcm = (word) => word;
  window.$main_controller = { LoadProgress: 0 };
  window.$alertMessage = (msg) => ElMessage.warning(msg || '当前访问人数过多，请稍后再试！');

  // 原项目点击广告牌/数字人后弹出的业务弹窗不在本 Demo 范围内，给一条轻提示说明入口已触发
  const tip = (text) => ElMessage.info(text);
  window.$openCustomerView = () => tip('「数字人客服」弹窗未搬入本 Demo');
  window.$show_zone_select_dialog = () => tip('「空间选择」弹窗未搬入本 Demo');
  window.$go_personal_space = () => tip('「个人空间」场景未搬入本 Demo');
  window.$go_money_borrow = () => tip('「借钱」弹窗未搬入本 Demo');
  window.$go_money_earn = () => tip('「赚钱」弹窗未搬入本 Demo');
  window.$go_money_gather = () => tip('「攒钱」弹窗未搬入本 Demo');
  window.$go_money_save = () => tip('「省钱」弹窗未搬入本 Demo');
  window.$go_money_spend = () => tip('「花钱」弹窗未搬入本 Demo');
  window.$go_money_manage = () => tip('「管钱」弹窗未搬入本 Demo');
  window.$go_page = () => tip('跳转手机银行页面未搬入本 Demo');
  window.$get_cash_fin_prod_list = () => Promise.resolve([
    { id: 'demo-1' }, { id: 'demo-2' }, { id: 'demo-3' }, { id: 'demo-4' },
  ]);
}

function loadClassicScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = resolveUrl(path);
    script.onload = () => {
      script.remove();
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`脚本加载失败：${path}`));
    };
    document.head.appendChild(script);
  });
}

const importModule = (path) => import(/* @vite-ignore */ resolveUrl(path));

function classDefined(name) {
  try {
    return window.eval(`typeof ${name}`) !== 'undefined';
  } catch (err) {
    return false;
  }
}

async function waitFor(check, timeout, message, interval = 60) {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeout) throw new Error(message);
    await sleep(interval);
  }
}

function isSceneReady() {
  const run = window.m_run;
  if (!run || !run.controls || !run.player || !run.player.user) return false;
  const custom = run.custom_Run;
  if (!custom || !custom.clickObject || !custom.effect) return false;
  const effect = custom.effect;
  return !!(
    effect.guideMat &&
    effect.mapRot &&
    custom.spflash &&
    custom.starflash &&
    custom.grassflash &&
    custom.lineFlash &&
    custom.butterfly
  );
}

async function bootEngine(engine) {
  engine.state = 'loading';
  window.projectID = 'caifu';
  applyShims();

  // 与源工程 public/index.html 的引入顺序保持一致
  await loadClassicScript('3d-metaverse-main-square/project/src/utils/jsUtils.js');
  await loadClassicScript('3d-metaverse-main-square/project/src/utils/jsCache.js');
  await loadClassicScript('3d-metaverse-main-square/project/src/main/jsMain.js');
  await loadClassicScript('3d-metaverse-main-square/project/src/main/jsLoad.js');

  const [threeNs, appMod, tweenMod, fflateMod, orbitMod] = await Promise.all([
    importModule('3d-metaverse-main-square/project/js/three.module.js'),
    importModule('3d-metaverse-main-square/project/js/app.js'),
    importModule('3d-metaverse-main-square/project/plugins/libs/tween.module.min.js'),
    importModule('3d-metaverse-main-square/project/plugins/libs/fflate.module.js'),
    importModule('3d-metaverse-main-square/project/plugins/controls/OrbitControls.js'),
  ]);
  window.THREE = threeNs;
  window.TWEEN = tweenMod.TWEEN;
  window.unzipSync = fflateMod.unzipSync;
  window.OrbitControls = orbitMod.OrbitControls;

  await loadClassicScript('3d-metaverse-main-square/project/src/utils/jsEditor.js');
  await loadClassicScript('3d-metaverse-main-square/project/src/main/jsRun.js');

  // jsRun.js 通过 importScript 注入的依赖是异步执行的，等它们全部就绪
  await waitFor(() => ENGINE_CLASSES.every(classDefined), 30000, '引擎依赖脚本加载超时');

  const res = await fetch(resolveUrl('3d-metaverse-main-square/project/app.json'));
  if (!res.ok) throw new Error('app.json 加载失败');
  const appJson = await res.json();

  const player = new appMod.APP.Player();
  engine.player = player;
  player.dom.style.display = 'none';
  window.player = player;
  player.load(appJson);
  player.play();

  // 主场景 sourceData.texture 为空，editor 的 12 个 resid 会逐个去请求远程墙面接口，这里直接返回空列表
  window.m_run.getSourceList = (callback) => {
    if (callback) callback(false);
  };

  await waitFor(isSceneReady, 90000, '主广场场景加载超时');
  // 等天空/草地/星空等基础特效贴图加载完再撤加载遮罩
  await sleep(600);
  engine.state = 'ready';
}

const hostRef = ref(null);
const engine = getEngine();
const ready = ref(engine.state === 'ready');
const progress = ref(engine.state === 'ready' ? 100 : 0);
const errorMsg = ref('');
const musicOn = ref(engine.music.playing);

let disposed = false;
let progressTimer = null;
let resizeObserver = null;

function applySize() {
  const host = hostRef.value;
  const player = engine.player;
  if (!host || !player || !host.isConnected) return;
  const width = host.clientWidth;
  const height = host.clientHeight;
  if (width < 2 || height < 2) return;
  player.setSize(width, height);
}

function attachStage() {
  const host = hostRef.value;
  const player = engine.player;
  if (!host || !player) return;
  const dom = player.dom;
  dom.style.display = 'block';
  dom.style.width = '100%';
  dom.style.height = '100%';
  if (dom.parentNode !== host) host.appendChild(dom);
  if (window.m_run) window.m_run.setRender(true);
  applySize();
  if (!resizeObserver && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => applySize());
    resizeObserver.observe(host);
  }
}

function startProgressPolling() {
  stopProgressPolling();
  progressTimer = window.setInterval(() => {
    const controller = window.$main_controller;
    if (!controller) return;
    const value = Math.max(0, Math.min(100, Number(controller.LoadProgress) || 0));
    progress.value = Math.max(progress.value, value);
  }, 120);
}

function stopProgressPolling() {
  if (progressTimer) {
    window.clearInterval(progressTimer);
    progressTimer = null;
  }
}

function toggleMusic() {
  setMusicPlaying(engine, !engine.music.playing);
  musicOn.value = engine.music.playing;
}

// 原项目 setOpenMusic：进入空间后监听首次 touchstart 自动开启背景音乐
function openMusicOnTouch(event) {
  if (event.target && event.target.closest && event.target.closest('.button_list')) return;
  document.body.removeEventListener('touchstart', openMusicOnTouch);
  setMusicPlaying(engine, true);
  musicOn.value = true;
}

function enterMusicStage() {
  document.body.addEventListener('touchstart', openMusicOnTouch);
  if (engine.music.playing) setMusicPlaying(engine, true);
}

function showBootError() {
  errorMsg.value = `${engine.error || '未知错误'}，请刷新页面重试`;
}

onMounted(async () => {
  musicOn.value = engine.music.playing;

  if (engine.state === 'ready') {
    attachStage();
    enterMusicStage();
    return;
  }
  if (engine.state === 'error') {
    showBootError();
    return;
  }

  if (!engine.promise) {
    engine.promise = bootEngine(engine).catch((err) => {
      console.error('[main-square] 场景初始化失败：', err);
      engine.state = 'error';
      engine.error = (err && err.message) || '未知错误';
    });
  }
  startProgressPolling();
  await engine.promise;
  stopProgressPolling();
  if (disposed) return;
  if (engine.state !== 'ready') {
    showBootError();
    return;
  }
  attachStage();
  ready.value = true;
  enterMusicStage();
});

onBeforeUnmount(() => {
  disposed = true;
  stopProgressPolling();
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  document.body.removeEventListener('touchstart', openMusicOnTouch);
  if (engine.music.audio) engine.music.audio.pause();
  if (window.m_run) window.m_run.setRender(false);
  if (engine.player && engine.player.dom.parentNode) {
    engine.player.dom.parentNode.removeChild(engine.player.dom);
  }
});
</script>

<style lang="less" scoped>
.main-square {
  position: relative;
  height: calc(100vh - 170px);
  min-height: 520px;
  margin: 20px;
  border-radius: 12px;
  overflow: hidden;
  background: #04091c;
  user-select: none;
}

.stage {
  position: absolute;
  inset: 0;

  :deep(canvas) {
    display: block;
    outline: none;
  }
}

.loading-mask {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #cfe0ff;
  background: radial-gradient(circle at 50% 45%, #0b1f4d 0%, #04091c 70%);
}

.loading-title {
  margin: 0;
  font-size: 16px;
  letter-spacing: 2px;
}

.loading-bar {
  width: 240px;
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;

  span {
    display: block;
    height: 100%;
    border-radius: 2px;
    background: linear-gradient(90deg, #2f7bff, #6fd3ff);
    transition: width 0.2s linear;
  }
}

.loading-msg {
  margin: 0;
  font-size: 12px;
  color: rgba(207, 224, 255, 0.75);
}

.fade-leave-active {
  transition: opacity 0.4s ease;
  pointer-events: none;
}

.fade-leave-to {
  opacity: 0;
}

.hint {
  position: absolute;
  left: 16px;
  bottom: 16px;
  z-index: 1;
  padding: 6px 12px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(235, 243, 255, 0.9);
  background: rgba(4, 12, 32, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  backdrop-filter: blur(6px);
  pointer-events: none;
}

.button_list {
  position: absolute;
  top: 18.5%;
  right: 3.7%;
  z-index: 1;
  width: 8%;

  > img {
    display: block;
    width: 100%;
    object-fit: contain;
    margin-bottom: 8px;
    cursor: pointer;
  }
}
</style>
