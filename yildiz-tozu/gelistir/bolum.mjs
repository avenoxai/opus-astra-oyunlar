import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const i=Number(process.argv[2]||3)
fs.mkdirSync('deneme',{recursive:true})
const gir=process.argv.includes('--olc')?fs.readFileSync('gelistir/olc.js','utf8').replaceAll("from './","from '../gelistir/").replace(/\nac\(\)\s*$/,'\n'):"import {ac} from '../gelistir/oyun.js'\n"
fs.writeFileSync('deneme/sahne.js',gir+"ac("+i+","+process.argv.includes('--gece')+")\n")
execFileSync('node',['gelistir/derle.mjs','deneme/sahne.js','deneme/sahne.html'],{stdio:'inherit'})
