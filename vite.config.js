import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
// Puts the script, styles, fonts, pictures and the 3D girl in one index.html, so it opens with a double click.
const oneFile={name:'one-file',enforce:'post',generateBundle(_,b){
  const html=b['index.html'];let js='',css=''
  for(const k of Object.keys(b)){if(k.endsWith('.js')){js+=b[k].code;delete b[k]}else if(k.endsWith('.css')){css+=b[k].source;delete b[k]}}
  html.source=html.source.replace(/<script[^>]*src=[^>]*><\/script>/,'').replace(/<link rel="stylesheet"[^>]*>/,'')
    .replace('</head>',()=>`<style>${css}</style></head>`).replace('</body>',()=>`<script type="module">${js.replace(/<\/script/g,'<\\/script')}</script></body>`)}}
export default defineConfig({plugins:[react(),oneFile],assetsInclude:['**/*.glb'],build:{assetsInlineLimit:1e8,cssCodeSplit:false,modulePreload:false,chunkSizeWarningLimit:1e5}})
