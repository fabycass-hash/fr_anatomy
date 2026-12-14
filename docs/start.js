const bundled=location.hostname==='appassets.androidplatform.net'
if(!bundled&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})
home()
