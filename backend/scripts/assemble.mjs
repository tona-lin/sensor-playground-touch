import fs from 'node:fs'
const read=name=>fs.readFileSync('worker/'+name,'utf8')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js',read('index.js')+'\nconst page='+JSON.stringify(read('game.html')))
