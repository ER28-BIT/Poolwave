// Both the wallet prompt and the verifier reconstruct this exact, origin-bound
// message. Nothing returned by an RPC or a web page becomes free-form signable text.
export const lifetime=5*60*1000
export function trialMessage(address,nonce,issued){
 if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)||!/^[0-9a-f]{64}$/.test(nonce)||
    !Number.isSafeInteger(issued)||issued<=0)throw Error('Invalid sign-in fields')
 return new TextEncoder().encode([
  'poolwave.measuretwice.xyz wants you to sign in with your Solana account:',
  address,'','Start or resume your one 7-day Poolwave Pro trial. No transaction, fees or spending permission.','',
  'URI: https://poolwave.measuretwice.xyz/','Version: 1','Chain ID: mainnet','Nonce: '+nonce,
  'Issued At: '+new Date(issued).toISOString(),'Expiration Time: '+new Date(issued+lifetime).toISOString()
 ].join('\n'))
}
