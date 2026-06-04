/* eslint-disable */
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 新增：声明CSS/SCSS/LESS文件模块，让TS认识它们
declare module '*.css'
declare module '*.scss'
declare module '*.less'