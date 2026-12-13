import {build} from 'esbuild'
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import http from 'node:http'
async function bundle(){
  const result=await build({entryPoints:['src/viewer.js'],bundle:true,minify:true,format:'iife',write:false})
  return (await readFile('src/index.html','utf8')).replace('/*APP*/',()=>result.outputFiles[0].text)
}
await mkdir('dist',{recursive:true})
await writeFile('dist/Dongguk.html',await bundle())
await copyFile('node_modules/three/LICENSE','dist/THREE-LICENSE.txt')
await copyFile('src/footprints.js','dist/footprints.js')
await copyFile('src/relief.js','dist/relief.js')
if(process.argv.includes('--serve')){
  http.createServer(async(req,res)=>{
    try{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(await bundle())}
    catch(e){res.statusCode=500;res.end(String(e))}
  }).listen(4181,'127.0.0.1',()=>console.log('http://127.0.0.1:4181'))
}
