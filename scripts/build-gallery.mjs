import { readdir, mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import convertHeic from 'heic-convert'
import sharp from 'sharp'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const sourceDirectory=path.join(root,'Gallery')
const outputDirectory=path.join(root,'public','assets','gallery')
const dataFile=path.join(root,'src','data','gallery.js')
const supportedExtensions=new Set(['.jpg','.jpeg','.png','.webp','.heic','.heif'])
const maximumBytes=200*1024
const pageSize=24

async function encodeWithinLimit(input,maximumWidth,qualitySteps) {
  for(const step of qualitySteps){
    const output=await sharp(input)
      .rotate()
      .resize({width:step.width||maximumWidth,withoutEnlargement:true})
      .webp({quality:step.quality,effort:5})
      .toBuffer()
    if(output.length<=maximumBytes)return output
  }
  throw new Error(`Could not reduce ${path.basename(input)} below ${maximumBytes} bytes`)
}

const names=(await readdir(sourceDirectory,{withFileTypes:true}))
  .filter(entry=>entry.isFile())
  .map(entry=>entry.name)
  .sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'}))
const images=names.filter(name=>supportedExtensions.has(path.extname(name).toLowerCase()))
const skipped=names.filter(name=>!supportedExtensions.has(path.extname(name).toLowerCase()))

await mkdir(outputDirectory,{recursive:true})

const gallery=[]
const totals={input:0,full:0,thumb:0}
const formats={}
let largestOutputBytes=0

for(let index=0;index<images.length;index++){
  const name=images[index]
  const input=path.join(sourceDirectory,name)
  const extension=path.extname(name).toLowerCase()
  const id=`photo-${String(index+1).padStart(3,'0')}`
  const fullName=`${id}.webp`
  const thumbName=`${id}-thumb.webp`
  const imageInput=extension==='.heic'||extension==='.heif'
    ? await convertHeic({buffer:await readFile(input),format:'JPEG',quality:0.95})
    : input
  const full=await encodeWithinLimit(imageInput,1440,[
    {width:1440,quality:76},
    {width:1280,quality:70},
    {width:1120,quality:66},
    {width:960,quality:62},
    {width:800,quality:56},
    {width:640,quality:48},
  ])
  const thumb=await encodeWithinLimit(imageInput,480,[
    {width:480,quality:70},
    {width:400,quality:64},
    {width:320,quality:56},
  ])
  await Promise.all([
    writeFile(path.join(outputDirectory,fullName),full),
    writeFile(path.join(outputDirectory,thumbName),thumb),
  ])
  const {width,height}=await sharp(full).metadata()
  gallery.push({
    id,
    src:`/assets/gallery/${fullName}`,
    thumb:`/assets/gallery/${thumbName}`,
    width,
    height,
    alt:`TechAlfa event photo ${index+1}`,
  })
  totals.input+=(await stat(input)).size
  totals.full+=full.length
  totals.thumb+=thumb.length
  largestOutputBytes=Math.max(largestOutputBytes,full.length,thumb.length)
  formats[extension]=(formats[extension]||0)+1
}

const source= `export const galleryPageCopy = ${JSON.stringify({
  eyebrow:'VISUAL ARCHIVE',
  title:'EVENT MOMENTS',
  description:'BROWSE THE GALLERY',
  loadMore:'LOAD MORE PHOTOS',
  pageSize,
  viewerLabel:'Photo viewer',
  swipeHint:'Swipe to browse photos',
},null,2)}

export const galleryImages = ${JSON.stringify(gallery,null,2)}
`
await writeFile(dataFile,source,'utf8')

console.log(JSON.stringify({
  processed:images.length,
  formats,
  skipped:skipped.length,
  skippedFiles:skipped,
  originalBytes:totals.input,
  fullImageBytes:totals.full,
  thumbnailBytes:totals.thumb,
  totalOutputBytes:totals.full+totals.thumb,
  largestOutputBytes,
},null,2))
