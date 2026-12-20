import {build} from 'esbuild'
import {mkdir,writeFile,cp} from 'node:fs/promises'
await mkdir('dist/demo',{recursive:true})
await cp('public','dist/demo',{recursive:true})
await build({
 stdin:{contents:"import {createRoot} from 'react-dom/client'; import Garage from './app/page.jsx'; import './app/globals.css'; createRoot(document.getElementById('root')).render(<Garage/>)",loader:'jsx',resolveDir:process.cwd()},
 bundle:true, minify:true, jsx:'automatic', target:'es2022', outfile:'dist/demo/main.js'
})
await writeFile('dist/demo/index.html','<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Garage AI · Демо</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/main.css"><body><div id="root"></div><script defer src="/main.js"></script></body></html>')
