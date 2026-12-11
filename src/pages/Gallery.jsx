import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { galleryImages, galleryPageCopy } from '../data/gallery'

export default function Gallery(){
  const [lightbox,setLightbox]=useState(null)
  const [visibleCount,setVisibleCount]=useState(galleryPageCopy.pageSize)
  const touchStartX=useRef(null)
  const visibleImages=galleryImages.slice(0,visibleCount)
  useEffect(()=>{
    if(lightbox===null)return undefined
    const handleKeyDown=event=>{
      if(event.key==='Escape')setLightbox(null)
      if(event.key==='ArrowLeft')setLightbox(index=>Math.max(0,index-1))
      if(event.key==='ArrowRight')setLightbox(index=>Math.min(galleryImages.length-1,index+1))
    }
    window.addEventListener('keydown',handleKeyDown)
    return()=>window.removeEventListener('keydown',handleKeyDown)
  },[lightbox])
  const changePhoto=direction=>setLightbox(index=>Math.max(0,Math.min(galleryImages.length-1,index+direction)))
  const handleTouchStart=event=>{touchStartX.current=event.changedTouches[0]?.clientX??null}
  const handleTouchEnd=event=>{
    if(touchStartX.current===null)return
    const distance=event.changedTouches[0].clientX-touchStartX.current
    touchStartX.current=null
    if(Math.abs(distance)>50)changePhoto(distance<0?1:-1)
  }
  return <section className="gallery-page page-shell"><div className="gallery-copy"><span className="eyebrow-cosmic">{galleryPageCopy.eyebrow}</span><h1>{galleryPageCopy.title}</h1><p>{galleryPageCopy.description}</p></div><div className="gallery-results"><div className="gallery-grid" aria-label="Gallery photos">{visibleImages.map((image,index)=><button className="gallery-photo" type="button" key={image.id} onClick={()=>setLightbox(index)} aria-label={`Open ${image.alt}`}><img src={image.thumb} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async"/><span>{image.alt}</span></button>)}</div>{visibleCount<galleryImages.length&&<button className="outline-button gallery-load-more" type="button" onClick={()=>setVisibleCount(count=>Math.min(galleryImages.length,count+galleryPageCopy.pageSize))}>{galleryPageCopy.loadMore}</button>}</div>
    {lightbox!==null&&<div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label={galleryPageCopy.viewerLabel} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}><button className="lightbox-close" onClick={()=>setLightbox(null)} aria-label="Close"><X/></button><button aria-label="Previous photo" onClick={()=>changePhoto(-1)} disabled={lightbox===0}><ChevronLeft/></button><div className="lightbox-image-wrap"><img src={galleryImages[lightbox].src} alt={galleryImages[lightbox].alt} width={galleryImages[lightbox].width} height={galleryImages[lightbox].height} decoding="async" fetchPriority="high"/><p>{galleryPageCopy.swipeHint}</p></div><button aria-label="Next photo" onClick={()=>changePhoto(1)} disabled={lightbox===galleryImages.length-1}><ChevronRight/></button></div>}
  </section>
}
