import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, process.cwd(), '')
  const clientPort = Number(process.env.VITE_PORT || rootEnv.VITE_PORT || '5173')
  const apiTarget = (process.env.API_PROXY_TARGET || rootEnv.API_PROXY_TARGET || 'http://127.0.0.1:3001')
    .trim()
    .replace(/\/+$/, '')

  if (!Number.isInteger(clientPort) || clientPort < 1 || clientPort > 65535) {
    throw new Error('VITE_PORT must be a valid TCP port.')
  }

  return {
    plugins:[react()],
    envDir:process.cwd(),
    build:{
      rolldownOptions:{
        output:{
          codeSplitting:{
            groups:[
              {
                name:'react-vendor',
                test:/node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority:2,
              },
            ],
          },
        },
      },
    },
    server:{
      port:clientPort,
      strictPort:true,
      proxy:{
        '/api':{ target:apiTarget },
      },
    },
  }
})
