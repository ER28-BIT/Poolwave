export async function intelligence(request, get = fetch) {
  const {pathname, searchParams} = new URL(request.url)
  if (request.method !== 'GET') return new Response(null,{status:405,headers:{Allow:'GET'}})
  const size = searchParams.get('size')
  let route
  if (pathname === '/api/intelligence/staking' && ['100','500','1000','2000'].includes(size))
    route = '/staking/v1/watch?positionUsd=' + size
  if (pathname === '/api/intelligence/tx' && /^[1-9]\d{0,9}$/.test(size) && Number(size)<=1e9)
    route = '/tx/v1/pulse?size=' + size
  if (!route) return new Response(null,{status:400})
  try {
    const res = await get('https://stakelens.onrender.com' + route,{
      redirect:'error',signal:AbortSignal.timeout(30000)
    })
    if (res.ok) return Response.json(await res.json(),{headers:{'Cache-Control':'no-store'}})
  } catch {}
  return new Response(null,{status:503})
}
