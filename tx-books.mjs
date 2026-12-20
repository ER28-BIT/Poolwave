export async function txBooks(request, read=fetch) {
  const params=new URL(request.url).searchParams
  const id=params.get('id')
  const reply=(value,status)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
  if(request.method!=='GET')return reply(null,405)
  if(params.size && (params.size!==1 || !/^[0-9a-f]{20}$/.test(id)))return reply(null,400)
  try {
    const result=await read('https://stakelens.onrender.com/tx/books'+(id?'?id='+id:''),{
      redirect:'error',signal:AbortSignal.timeout(45000)
    })
    if(result.ok)return reply(await result.json(),200)
    return reply(null,[404,429].includes(result.status)?result.status:503)
  } catch { return reply(null,503) }
}
