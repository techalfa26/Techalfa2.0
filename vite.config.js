import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, process.cwd(), '')
  const apiPort = process.env.PORT || rootEnv.PORT || '3001'

  return {
    plugins:[react()],
    envDir:'./client',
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
      proxy:{
        '/api':`http://localhost:${apiPort}`,
      },
    },
  }
})
