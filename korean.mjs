// UI labels only. Token names, identifiers, addresses and provider disclosures stay verbatim.
const labels=new Map(Object.entries({
 'How to read':'사용법','Install':'설치','Snapshot':'공유','Liquidity':'유동성','Activity':'거래 활동','Execution ↗':'체결 비교 ↗',
 'Pairs ↗':'거래쌍 ↗','Focus pool':'풀 확대','Show all':'전체 보기','Pool details':'풀 정보','5m swaps':'최근 5분 거래',
 'Assess exit cost':'매도 비용 분석 ↗','Volume · 24h':'24시간 거래량','Swaps · 5m':'5분 거래 건수','Play':'재생','Pause':'정지','Latest':'최신',
 'Research Report':'리서치 보고서 (영문)','Compare exit routes ↗':'매도 경로 비교 ↗','Compare pools':'풀 비교',
 'Data by CoinGecko · GeckoTerminal':'출처 · CoinGecko / GeckoTerminal','Select an asset':'자산 선택','Solana pairs':'솔라나 거래쌍',
 'Compare pools by reserve size and recent activity. Prices are in USD for the first asset.':'풀의 유동성과 최근 거래를 비교하세요. 가격은 첫 번째 자산의 미국 달러 기준입니다.',
 'Fetching pools…':'풀 불러오는 중…','Waiting for a second observation':'다음 관측값을 기다리는 중','Replay starts after two live readings':'실시간 데이터가 두 번 수집되면 재생할 수 있습니다.',
 'Size · 5m swaps':'크기 · 5분 거래 수','Glow · turnover':'밝기 · 회전율','Turnover unavailable':'회전율 정보 없음',
 'No swaps in this window':'최근 5분간 거래 없음','Session trend needs two live readings for this pool.':'추세를 보려면 이 풀의 실시간 관측값이 2개 이상 필요합니다.',
 'Swap count · 5m':'5분 거래 건수','Checking recent swaps…':'최근 거래 확인 중…','No recent trade in sample':'표본에 최근 거래 없음',
 'Waiting for next trade sample':'다음 거래 표본 대기 중','Trade sample unavailable':'거래 표본을 불러올 수 없습니다','Saved activity':'저장된 거래 활동',
 'Shared pool unavailable. Showing another pool.':'공유된 풀을 찾을 수 없어 다른 풀을 표시합니다.',
 'Share snapshot':'스냅샷 공유','Save PNG':'PNG 저장','Copy live link':'실시간 링크 복사','Link copied':'복사 완료',
 'The PNG captures these figures. The link opens the current market view.':'PNG에는 현재 수치가 저장됩니다. 링크를 열면 최신 시장 정보가 표시됩니다.',
 'Pair':'거래쌍','Buys / sells · 5m':'5분 매수 / 매도','Unavailable · Retry':'연결 실패 · 재시도','No first-page matches · Retry':'첫 페이지에 일치하는 풀 없음 · 재시도',
 'Rate limited · Retry in a minute':'요청 한도 초과 · 1분 후 재시도','Partial data · Retry':'일부 데이터만 수신 · 재시도','Refresh incomplete · showing previous results.':'갱신 실패 · 이전 결과 표시 중',
 'Get estimates':'예상 금액 조회','Position':'포지션','Save size on device':'금액 저장','Forget saved size':'저장한 금액 삭제',
 'Requesting two quotes…':'두 경로의 예상 금액 조회 중…','Estimates expired. Request fresh quotes.':'유효 시간이 지났습니다. 다시 조회하세요.',
 'Two fresh verified quotes are unavailable. Try again or open StakeLens.':'최신 견적 2개를 확인할 수 없습니다. 다시 시도하거나 StakeLens를 여세요.',
 'Research Report · Devnet':'리서치 보고서 · 테스트넷 (영문)','Full assessment on StakeLens ↗':'StakeLens에서 상세 분석 보기 ↗',
 'StakeLens estimates for this asset across routes. Neither route is restricted to the selected pool.':'선택한 풀 이외의 경로도 포함한 StakeLens의 자산별 예상 매도 금액입니다. 입력 단위는 USD입니다.',
 'Select asset':'자산 선택','Sphere size':'구 크기','Network':'네트워크','Previous pool':'이전 풀','Next pool':'다음 풀','Close':'닫기',
 'Previous spheres':'이전 페이지','Next spheres':'다음 페이지','Zoom in':'확대','Zoom out':'축소','Reset camera':'시점 초기화','Pause motion':'움직임 정지','Play motion':'움직임 재생',
 'Refresh market data':'데이터 새로고침','Recorded observation':'기록된 관측값','First pool':'첫 번째 풀','Second pool':'두 번째 풀',
 'Interactive Solana pool map':'솔라나 유동성 풀 지도','Turnover by observation':'관측 시점별 회전율','Same proceeds at four decimals':'소수점 넷째 자리까지 동일한 수령액'
}))
export function translate(t){
 if(labels.has(t))return labels.get(t)
 return t.replace(/^(Live|Saved|Replay|Observed) · /,(_,v)=>({Live:'실시간',Saved:'저장됨',Replay:'다시보기',Observed:'관측'}[v])+' · ')
 .replace(/^Execution · /,'체결 비교 · ').replace(' price · ',' 가격 · ').replace(/ price$/,' 가격')
 .replace(' · Snapshot',' · 스냅샷').replace(' swaps · 5 min','건 · 최근 5분').replace(' swaps · 5m','건 · 5분')
 .replace(/ swaps$/,'건').replace(/(\d+) buys/g,'매수 $1건').replace(/(\d+) sells/g,'매도 $1건')
 .replace('% buys · ','% 매수 · ').replace('× turnover · 24h volume / reserves','배 회전율 · 24시간 거래량 / 현재 유동성')
 .replace(' volume (24h)',' 거래량 (24시간)').replace(' / 60 observations this session',' / 60회 관측 (현재 세션)')
 .replace(' liquidity vs ',' 유동성 변화 · 기준 ').replace(/^(\d+) pools? · /,'풀 $1개 · ').replace(/ reserves$/,' 유동성')
 .replace(/^(\d+–\d+) of (\d+)$/,'$1 / $2').replace('Recent tab data · refresh for live. ','탭에 저장된 데이터입니다. 새로고침하세요. ')
 .replace('Partial · one feed unavailable. ','일부 데이터만 표시합니다. ').replace('Ranked by 5m swaps. ','5분 거래 건수순. ')
 .replace('Ranked by 24h volume. ','24시간 거래량순. ').replace('First-page results and shared pool. Sizes relative to this page.','첫 페이지 결과와 공유된 풀만 포함합니다. 구의 크기는 현재 화면 기준입니다.')
 .replace('Sample · Base buy','표본 · 기준 자산 매수').replace('Sample · Base sell','표본 · 기준 자산 매도')
 .replace(' below reference · ',' 기준가 미만 · ').replace(' above reference · ',' 기준가 초과 · ')
 .replace(' estimates ',' 예상 수령액이 ').replace(' USDC more · ',' USDC 더 많음 · ').replace(' bps of position','bp 차이')
 .replace(' readings since ','회 관측 · 시작 ').replace(' · turnover ',' · 회전율 변화 ').replace(' · lowest reserves ',' · 최저 유동성 ').replace('% vs first','% (최초 대비)')
}
export function localize(){
 const apply=n=>{
  if(n.nodeType===3){
   if(n.parentElement?.closest('script,style,code,option,#pair,#dex,#symbol,[lang=en]'))return
   const t=n.data.trim(),v=translate(t)
   if(v!==t)n.data=n.data.replace(t,()=>v)
  }else if(n.nodeType===1){
   for(const a of ['aria-label','title']){
    const t=n.getAttribute(a)
    if(t&&labels.has(t))n.setAttribute(a,labels.get(t))
   }
   for(const child of n.childNodes)apply(child)
  }
 }
 apply(document.body)
 new MutationObserver(rows=>{
  for(const row of rows){
   if(row.type==='attributes'){
    const t=row.target.getAttribute(row.attributeName)
    if(labels.has(t))row.target.setAttribute(row.attributeName,labels.get(t))
   }else if(row.type==='characterData')apply(row.target)
   else for(const n of row.addedNodes)apply(n)
  }
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['aria-label','title']})
}
