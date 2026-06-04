const { defineConfig } = require('@vue/cli-service')
const path = require('path')

function resolve(dir) {
  return path.join(__dirname, dir)
}

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  configureWebpack: {
    resolve: {
      alias: {
        '@': path.resolve(__dirname,'src')
      }
    }
  },
  devServer: {
    port: 9191,
    host: '0.0.0.0',
    open: true,
    allowedHosts: 'all',
    proxy: {
      '/api/auth': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/api/express': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/api/delivery': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/api/building': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/api/admin': {
        target: 'http://localhost:8080',
        changeOrigin: true
      },
      '/api/user': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})