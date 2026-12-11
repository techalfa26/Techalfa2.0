import { useCallback, useEffect, useState } from 'react'
import { Download, Search, X } from 'lucide-react'
import { api } from '../utils/api'

const storageKey = 'techalfa-admin-api-key'
const labels = { pending:'Pending', verified:'Verified', rejected:'Rejected' }

function getSummary(registration,track) {
  return {
    id:registration.registrationId,
    name:track==='envision'?registration.teamName:registration.name,
    college:track==='envision'?registration.leader?.college:registration.college,
    utr:registration.transactionId,
    status:registration.paymentStatus,
    createdAt:registration.createdAt,
  }
}

export default function Admin() {
  const [key,setKey] = useState(()=>sessionStorage.getItem(storageKey)||'')
  const [inputKey,setInputKey] = useState('')
  const [track,setTrack] = useState('envision')
  const [status,setStatus] = useState('')
  const [search,setSearch] = useState('')
  const [rows,setRows] = useState([])
  const [total,setTotal] = useState(0)
  const [page,setPage] = useState(1)
  const [stats,setStats] = useState(null)
  const [selected,setSelected] = useState(null)
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!key) return
    setLoading(true)
    setError('')
    try {
      const query = new URLSearchParams({ page:String(page), limit:'100' })
      if (search.trim()) query.set('search',search.trim())
      if (status) query.set('status',status)
      const [list,summary] = await Promise.all([
        api.get(`/api/admin/registrations${track==='workshop'?'/workshops':''}?${query}`,{headers:{'x-admin-api-key':key}}),
        api.get('/api/admin/registrations/stats',{headers:{'x-admin-api-key':key}}),
      ])
      setRows(list.registrations)
      setTotal(list.total)
      setStats(summary)
    } catch (requestError) {
      if (requestError.status === 401 || requestError.status === 403) {
        sessionStorage.removeItem(storageKey)
        setKey('')
        setError('That API key was not accepted. Check it and try again.')
      } else setError(requestError.message)
    } finally {
      setLoading(false)
    }
  },[key,track,status,search,page])

  useEffect(()=>{
    const timer=setTimeout(()=>load(),250)
    return()=>clearTimeout(timer)
  },[load])

  useEffect(()=>{
    if (!selected) return undefined
    const previousFocus=document.activeElement
    const drawer=document.querySelector('.registration-drawer')
    const focusable=drawer?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled])') || []
    focusable[0]?.focus()
    const onKeyDown=event=>{
      if(event.key==='Escape'){
        setSelected(null)
        return
      }
      if(event.key!=='Tab'||!focusable.length)return
      const first=focusable[0]
      const last=focusable[focusable.length-1]
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
    document.addEventListener('keydown',onKeyDown)
    return()=>{
      document.removeEventListener('keydown',onKeyDown)
      previousFocus?.focus?.()
    }
  },[selected])

  const login = async event => {
    event.preventDefault()
    if (!inputKey.trim()) {
      setError('Enter the organizer API key.')
      return
    }
    sessionStorage.setItem(storageKey,inputKey.trim())
    setKey(inputKey.trim())
    setInputKey('')
  }

  const updateStatus = async (registration,statusValue) => {
    try {
      await api.patch(`/api/admin/registrations${track==='workshop'?'/workshops':''}/${encodeURIComponent(registration.registrationId)}/payment-status`,{paymentStatus:statusValue},{headers:{'x-admin-api-key':key}})
      await load()
      setSelected(current=>current?.registrationId===registration.registrationId?{...current,paymentStatus:statusValue}:current)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const exportCsv = async () => {
    try {
      const file = await api.get(`/api/admin/registrations${track==='workshop'?'/workshops':''}/export.csv`,{headers:{'x-admin-api-key':key},responseType:'blob'})
      const url = URL.createObjectURL(file)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `${track}-registrations.csv`
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const logout = () => {
    sessionStorage.removeItem(storageKey)
    setKey('')
    setRows([])
    setStats(null)
  }

  if (!key) return <section className="utility-page admin-page">
    <header className="utility-heading"><span className="eyebrow-cosmic">ORGANIZER ACCESS</span><h1>ADMIN <em>PORTAL</em></h1></header>
    <form className="utility-card admin-login" onSubmit={login}>
      <label htmlFor="admin-api-key">API key</label>
      <input id="admin-api-key" type="password" autoComplete="current-password" value={inputKey} onChange={event=>setInputKey(event.target.value)}/>
      <p>The key is held in this tab’s session storage and is cleared when you sign out or close the tab.</p>
      {error&&<p className="utility-error" role="alert">{error}</p>}
      <button className="gold-button">CONTINUE</button>
    </form>
  </section>

  const summary = stats?.[track] || { total:0,pending:0,verified:0,rejected:0,revenueEstimate:0 }
  return <section className="utility-page admin-page">
    <header className="utility-heading admin-heading"><div><span className="eyebrow-cosmic">ORGANIZER ACCESS</span><h1>REGISTRATION <em>DESK</em></h1></div><button className="outline-button" onClick={logout}>SIGN OUT</button></header>
    <div className="admin-tabs" role="tablist" aria-label="Registration type">{[['envision','ENVISION'],['workshop','WORKSHOP']].map(([value,label])=><button role="tab" aria-selected={track===value} className={track===value?'active':''} key={value} onClick={()=>{setTrack(value);setPage(1)}}>{label}</button>)}</div>
    <div className="admin-stats">{[['TOTAL',summary.total],['PENDING',summary.pending],['VERIFIED',summary.verified],['REJECTED',summary.rejected],['REVENUE ESTIMATE',`₹${summary.revenueEstimate.toLocaleString('en-IN')}`]].map(([label,value])=><article className="utility-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
    <div className="admin-toolbar utility-card"><form onSubmit={event=>{event.preventDefault();load()}}><Search size={17}/><input aria-label="Search registrations" placeholder="Search ID, name, college or UTR" value={search} onChange={event=>{setSearch(event.target.value);setPage(1)}}/><button className="outline-button">SEARCH</button></form><select aria-label="Filter by payment status" value={status} onChange={event=>{setStatus(event.target.value);setPage(1)}}><option value="">All statuses</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button className="gold-button" onClick={exportCsv}><Download size={16}/> EXPORT CSV</button></div>
    {error&&<p className="utility-error" role="alert">{error}</p>}
    <div className="admin-table-wrap utility-card"><table><thead><tr><th>ID</th><th>{track==='envision'?'Team':'Participant'}</th><th>College</th><th>UTR</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead><tbody>
      {loading&&<tr><td colSpan="7">Loading registrations…</td></tr>}
      {!loading&&!rows.length&&<tr><td colSpan="7">No registrations match this search.</td></tr>}
      {!loading&&rows.map(registration=>{const row=getSummary(registration,track);return <tr key={registration.registrationId}>
        <td><button className="table-link" onClick={()=>setSelected(registration)}>{row.id}</button></td><td>{row.name}</td><td>{row.college}</td><td>{row.utr}</td><td><span className={`status-badge ${row.status}`}>{labels[row.status]||row.status}</span></td><td>{new Date(row.createdAt).toLocaleDateString('en-IN')}</td>
        <td><button className="table-action" onClick={()=>setSelected(registration)}>DETAILS</button><button className="table-action" disabled={row.status==='verified'} onClick={()=>updateStatus(registration,'verified')}>VERIFY</button><button className="table-action reject" disabled={row.status==='rejected'} onClick={()=>updateStatus(registration,'rejected')}>REJECT</button></td>
      </tr>})}
    </tbody></table></div>
    <div className="admin-pagination"><span>{total} registrations · page {page} of {Math.max(1,Math.ceil(total/100))}</span><div><button className="outline-button" disabled={page<=1||loading} onClick={()=>setPage(value=>Math.max(1,value-1))}>PREVIOUS</button><button className="outline-button" disabled={page>=Math.ceil(total/100)||loading} onClick={()=>setPage(value=>value+1)}>NEXT</button></div></div>
    {selected&&<div className="drawer-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setSelected(null)}}><aside className="registration-drawer" role="dialog" aria-modal="true" aria-labelledby="registration-drawer-title"><header><div><span className="eyebrow-cosmic">REGISTRATION DETAILS</span><h2 id="registration-drawer-title">{selected.registrationId}</h2></div><button aria-label="Close details" onClick={()=>setSelected(null)}><X/></button></header><dl>
      {Object.entries(selected).filter(([field,value])=>!['_id','__v','versionKey'].includes(field)&&typeof value!=='object'&&value!==undefined).map(([field,value])=><div key={field}><dt>{field.replace(/[A-Z]/g,letter=>` ${letter}`).replace(/^./,letter=>letter.toUpperCase())}</dt><dd>{field==='createdAt'?new Date(value).toLocaleString('en-IN'):String(value)}</dd></div>)}
      {selected.leader&&Object.entries(selected.leader).map(([field,value])=><div key={`leader-${field}`}><dt>Leader {field}</dt><dd>{String(value)}</dd></div>)}
      {selected.members?.map((member,index)=><div key={`member-${index}`}><dt>Member {index+2}</dt><dd>{member.name} · {member.email} · {member.phone}</dd></div>)}
    </dl><div className="drawer-actions"><button className="gold-button" onClick={()=>updateStatus(selected,'verified')}>VERIFY PAYMENT</button><button className="outline-button" onClick={()=>updateStatus(selected,'rejected')}>REJECT PAYMENT</button></div></aside></div>}
  </section>
}
