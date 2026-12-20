import {simulate,quantity} from './depth.mjs'
const $=id=>document.getElementById(id)
const node=(tag,text='',cls='')=>{
  const el=document.createElement(tag)
  el.textContent=text
  el.className=cls
  return el
}
const market=new URL(location.href).searchParams.get('market')
const name=p=>p.featured?'TX-USTX':p.id
const short=s=>s.length>20?s.slice(0,10)+'…'+s.slice(-6):s
const label=p=>(p.baseUnit||short(p.base))+' / '+(p.quoteUnit||short(p.quote))
const link=value=>'/tx?market='+encodeURIComponent(value)
const status=$('status')
let timer

async function read(suffix=''){
  const control=new AbortController()
  const timer=setTimeout(()=>control.abort(),9000)
  try{
    const response=await fetch('https://stakelens.onrender.com/tx/books'+suffix,{credentials:'omit',redirect:'error',signal:control.signal})
    if(!response.ok)throw Error()
    const data=await response.json()
    if(suffix){
      if(data?.executable!==false||!data.pair||![data.bids,data.asks].every(side=>
        Array.isArray(side?.levels)&&Math.abs(Date.now()-Date.parse(side.at))<=60000))throw Error()
    }else if(!Array.isArray(data?.pairs)||!data.pairs.length)throw Error()
    return data
  }finally{clearTimeout(timer)}
}

const blockLabel=side=>side.block?'Block '+side.block:'Block unavailable'
function draw({pair,bids,asks,spreadBps,direct},partial){
  const human=!!(pair.baseUnit&&pair.quoteUnit)
  const unit=human?pair.baseUnit:'base atoms'
  const format=n=>human?(n/1000000n).toLocaleString('en-US')+('.'+String(n%1000000n).padStart(6,'0')).replace(/\.?0+$/,''):n.toLocaleString('en-US')
  const price=row=>!row?'—':human?String(Number(row.price)):row.price
  const sides=[bids,asks]
  const sum=side=>side.levels.reduce((n,row)=>n+BigInt(row.quantity),0n)
  const maxTotal=Math.max(1,...sides.map(s=>Number(sum(s))))
  const peak=Math.max(1,...sides.flatMap(s=>s.levels.map(r=>Number(r.quantity))))
  const same=!direct&&bids.block===asks.block
  const limited=bids.partial||asks.partial
  const warnings=[]
  if(partial)warnings.push('Catalog truncated.')
  if(direct)warnings.push("Direct TX data · fetch times shown. Block heights and spread unavailable.")
  else if(!same)warnings.push('Different blocks. Compare sides separately.')
  if(limited)warnings.push('Partial book. Only displayed levels are counted.')
  const sim=$('sim')
  sim.hidden=!(pair.featured && pair.baseUnit==='TX' && pair.quoteUnit==='USTX')
  const estimate=()=>{
    if(sim.hidden)return
    const box=$('estimate')
    const direction=$('direction').value
    const sell=direction==='sell'
    const side=sell?bids:asks
    const elapsed=Date.now()-Date.parse(side.at)
    if(!Number.isFinite(elapsed)||elapsed>60000||elapsed< -15000){
      box.textContent='Refresh to simulate with a current book.'
      return
    }
    try{
      const r=simulate($('size').value.trim(),direction,side.levels)
      if(!r){
        box.textContent='Enter a positive TX amount with up to six decimal places, without commas.'
        return
      }
      const metrics=node('div','','metrics')
      for(const [label,value] of [
        ['Filled',quantity(r.filled)+' TX'],
        ['Unfilled',quantity(r.remaining)+' TX'],
        ['Avg. price per TX',r.average?r.average+' USTX':'—'],
        [sell?'Est. proceeds':'Est. cost',r.total+' USTX']
      ]){
        const metric=node('div')
        metric.append(node('small',label),node('strong',value))
        metrics.append(metric)
      }
      const note=(side.partial?'Partial book · unfilled is relative to visible orders only. ':'')+
        (r.count?r.count+' '+(sell?'bid':'ask')+' level'+(r.count===1?'':'s'):'No visible orders on this side')+' · '+blockLabel(side)
      box.replaceChildren(metrics,node('small',note))
    }catch{box.textContent='Unable to estimate this book. Refresh to retry.'}
  }
  $('size').oninput=estimate
  $('direction').onchange=estimate
  let expired
  const age=()=> {
    const now=Date.now()
    const flags=sides.map(s=>now-Date.parse(s.at)>60000||now-Date.parse(s.at)< -15000).join()
    if(flags!==expired){estimate();expired=flags}
    const oldest=Math.min(...sides.map(s=>Date.parse(s.at)))
    const stale=!Number.isFinite(oldest)||Date.now()-oldest>60000
    status.textContent=[stale?'Stale snapshot · refresh before comparing.':'Read-only snapshot',...warnings].join(' ')
  }
  age()
  timer=setInterval(age,5000)
  $('bid').textContent=price(bids.levels[0])
  $('ask').textContent=price(asks.levels[0])
  $('spread').textContent=same&&!limited&&bids.levels.length&&asks.levels.length&&Number.isFinite(spreadBps)?spreadBps+' bps':'—'
  $('units').textContent=human?'Price in '+pair.quoteUnit+' per '+unit+' · Depth in '+unit:'Raw units · Price in quote atoms per base atom · Depth in base atoms'
  $('denoms').textContent=pair.base+' / '+pair.quote
  $('source').href='https://stakelens.onrender.com/tx#'+pair.id
  $('panes').replaceChildren()
  $('focus').textContent='No visible orders.'
  let first
  sides.forEach((side,i)=>{
    const title=i?'Asks':'Bids'
    const book=node('div','','book')
    const orbit=node('div','','orbit')
    book.append(node('h2',title+' · '+format(sum(side))+' '+unit),
      node('small',blockLabel(side)+' · '+side.at+(side.partial?' · Truncated':'')))
    $('panes').append(book)
    if(!side.levels.length){book.append(node('p','No visible '+title.toLowerCase()+'.'));return}
    const header=node('div','','level')
    for(const text of ['Price','Quantity','Cumulative'])header.append(node('span',text))
    book.append(orbit,header)
    let running=0n
    for(const row of side.levels){
      const q=BigInt(row.quantity)
      running+=q
      const total=format(running)
      const description=title+' · '+format(q)+' '+unit+' at '+price(row)+' · '+total+' '+unit+' cumulative'
      const ball=node('button')
      const skin=node('span')
      skin.style.setProperty('--d',96*Math.sqrt(Number(q)/peak)+'px')
      ball.append(skin)
      orbit.append(ball)
      const line=node('button','','level')
      line.style.setProperty('--fill',100*Number(running)/maxTotal+'%')
      for(const value of [price(row),format(q),total])line.append(node('span',value))
      book.append(line)
      const select=()=>{
        $('panes').querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'))
        for(const b of [ball,line])b.setAttribute('aria-pressed','true')
        $('focus').textContent=description
      }
      for(const button of [ball,line]){
        button.title=description
        button.setAttribute('aria-label',description)
        button.setAttribute('aria-pressed','false')
        button.onclick=select
      }
      first??=select
    }
  })
  first?.()
  $('result').hidden=false
}

async function load(){
  clearInterval(timer)
  $('result').hidden=true
  $('share').disabled=$('refresh').disabled=$('markets').disabled=true
  status.textContent='Reading TX markets…'
  try{
    const catalog=await read().catch(async()=>{
      status.textContent='Trying TX directly…'
      return (await import('./tx-direct.mjs')).directCatalog()
    })
    const pairs=catalog.pairs.sort((a,b)=>Number(b.featured)-Number(a.featured)||label(a).localeCompare(label(b)))
    const pair=pairs.find(p=>market===null?p.featured:name(p)===market||p.id===market)
    const menu=$('markets')
    menu.replaceChildren(new Option('Select a market',''))
    menu.options[0].disabled=true
    for(const p of pairs){
      const option=new Option(label(p)+(p.supported?'':' · unavailable'),name(p))
      option.disabled=!p.supported
      menu.add(option)
    }
    menu.value=pair?name(pair):''
    if(!pair?.supported){
      status.textContent='Market unavailable in this catalog. Select another book.'
      return
    }
    document.title=label(pair)+' · TX liquidity · Poolwave'
    history.replaceState(null,'',link(name(pair)))
    status.textContent='Reading both sides of the book…'
    const fallback=async()=>{
      status.textContent='Reading orders directly from TX…'
      return (await import('./tx-direct.mjs')).directBook(pair)
    }
    const book=catalog.direct?await fallback():await read('?id='+pair.id).catch(fallback)
    if(book.pair.id!==pair.id||book.executable!==false)throw Error()
    draw(book,catalog.partial)
    $('share').disabled=false
  }catch{
    status.textContent='Cannot load TX data. Check your connection and select Refresh.'
  }finally{
    $('markets').disabled=!$('markets').options[1]
    $('refresh').disabled=false
  }
}
$('markets').onchange=e=>location.assign(link(e.target.value))
$('refresh').onclick=load
$('share').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(location.href)
    $('share').textContent='Copied'
    setTimeout(()=>$('share').textContent='Copy link',1800)
  }catch{window.prompt('Copy market URL',location.href)}
}
load()
