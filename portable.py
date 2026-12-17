"""Build a self-contained downloadable edition from dist without embedding keys."""
import base64, json, pathlib, sys
root=pathlib.Path(__file__).resolve().parent/'dist'
def encode(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((root/path).read_bytes()).decode()
html=(root/'index.html').read_text().replace('<script src="assessment-link.js" defer></script>', '')
css=(root/'style.css').read_text()
for name in ['body.woff2','mono.woff2']:
    css=css.replace(name,encode(name,'font/woff2'))
assets={name.name:encode(name,'image/webp') for name in root.glob('*.webp')}
for name in (root/'data').glob('*.json'):
    assets['data/'+name.name]=encode(name,'application/json')
script='window.localAssets='+json.dumps(assets)+';'
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=html.replace('<script src="app.js" defer></script>', '<script>'+script+'</script><script src="'+encode('app.js','text/javascript')+'"></script>')
for file in root.glob('*license.txt'):
    html+='\n<!-- '+file.name+'\n'+file.read_text().replace('--','- -')+' -->'
pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'Poolwave.html').write_text(html)
