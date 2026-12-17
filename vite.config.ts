import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/build-vue3/' : '/', // 开发环境 '/'，生产部署 '/build-vue3/'
  // publicDir 默认为 'public'；这里指向 3D元宇宙主广场 运行时资源目录，使 images/、project/、source/ 等直接按根路径访问，
  // 代价是默认 public/ 不再被提供（public/vite.svg 的 favicon 失效）
  publicDir: 'src/res/3d-metaverse-main-square',
  plugins: [vue()],
  server: {
    port: 888,// 项目运行的端口号
    proxy: {
      '/baiduMap': {
        target: 'https://map.baidu.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/baiduMap/, ''),
      },
    },
  },
}))
