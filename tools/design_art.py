"""Render original identity boards from type, vector marks and project photographs."""
from playwright.sync_api import sync_playwright
from pathlib import Path

out = Path('public/art/design')
out.mkdir(parents=True,exist_ok=True)
style = """
*{box-sizing:border-box}body{margin:0;font:600 24px Arial;overflow:hidden}
main{width:1400px;height:1000px;position:relative;overflow:hidden;isolation:isolate}
main:after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.11;background:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' width='180' height='180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23fff' filter='url(%23n)' d='M0 0h180v180H0z'/%3E%3C/svg%3E")}
b,i,svg,div,img{position:absolute}img{width:100%;height:100%;object-fit:cover;inset:0;z-index:-1}
div{inset:55px;display:flex;justify-content:space-between;font:23px monospace}
b{letter-spacing:-.08em;line-height:.86}i{font-style:normal;font-weight:400}
"""
def svg(paths,box):
    return f'<svg style="{box}" viewBox="0 0 500 500" fill="currentColor">{paths}</svg>'
def board(bg,ink,content):
    return f'<main style="background:{bg};color:{ink}">{content}</main>'
def label(a,b):
    return f'<div><span>{a}</span><span>{b}</span></div>'
def render(n,v):
    if n==0:
        k='<path d="M56 104 186 45V394L56 454ZM211 191 442 46V194L211 325ZM211 354 338 280 450 449H291Z"/>'
        if v:
            return board('#b3b0a7','#242420','<img src="/photos/villa.webp" style="filter:brightness(.7)"/><section style="position:absolute;left:168px;top:270px;transform:rotate(-8deg);width:1000px;height:496px;background:#d7de49;box-shadow:20px 46px 50px #0008">'+svg(k,'left:38px;top:42px;width:154px')+'<b style="bottom:46px;left:44px;font-size:123px">Kern</b><i style="right:42px;bottom:48px">Architects<br>Project Office</i></section>')
        return board('#deddd4','#151711',svg(k,'width:425px;left:487px;top:172px')+'<b style="font-size:205px;left:484px;top:602px">Kern</b>')
    if n==1:
        rings=''.join(f'<ellipse cx="250" cy="250" rx="{212-i*2.7}" ry="{112-i*1.6}" transform="rotate({i*3.9} 250 250)" stroke="currentColor" fill="none" stroke-width="2.7"/>' for i in range(52))
        return board('#13111b' if v else '#f74914','#d9cdff' if v else '#160e0b',svg(rings,'width:1180px;top:-85px;left:305px')+label('ЭЛЕКТРОННАЯ МУЗЫКА','22:00 — 06:00')+'<b style="top:120px;left:35px;font-size:203px">ОБОРОТ</b><b style="bottom:45px;left:42px;font-size:183px">'+('02' if v else '01')+'</b><i style="bottom:70px;right:60px;font-size:40px">НОЧНАЯ СЕРИЯ</i>')
    if n==2:
        bags=''
        for i,col in enumerate(['#a54828','#eed2a0','#3d4937']):
            mark=svg('<path d="M30 240C65 2 384 5 463 185Q195 113 92 415Q15 365 30 240M472 232Q353 199 248 348L140 445Q411 540 472 232"/>','top:205px;left:79px;width:200px')
            bags+=f'<section style="position:absolute;left:{104+i*387}px;top:{155+(i%2)*54}px;transform:rotate({(i-1)*6}deg);width:360px;height:643px;background:linear-gradient(90deg,#0002, transparent 6%,#fff2 66%,#0002 97%),{col};color:{"#522a1e" if i==1 else "#fff2dd"};box-shadow:16px 31px 30px #33190557,inset 0 26px #0001,inset 0 -18px #0001;border-radius:4px"><b style="top:72px;left:26px;font:italic 101px Georgia">Bruma</b>{mark}<i style="bottom:55px;left:27px;font:21px monospace">{["COLOMBIA","ETHIOPIA","BRASIL"][i]}<br>250 G / {"FILTER" if i==1 else "ESPRESSO"}</i></section>'
        return board('#d3b694' if not v else '#e4dfcf','#381b17',bags if not v else '<img src="/photos/beans.webp" style="filter:brightness(.52)"/><b style="color:#fbe2ae;top:294px;left:137px;font:italic 392px Georgia">Bruma</b>')
    if n==3:
        stripes=''.join(f'<path d="M{20+i*83} 30h59L{155+i*83} 250 79 470H20L95 250Z"/>' for i in range(4))
        return board('#ccfc3a' if v else '#221947','#131615' if v else '#dcff44',svg(stripes,'width:1200px;left:495px;top:-90px;opacity:.55')+label('TEMPO RUN CLUB','TRAINING / 05')+'<b style="left:66px;top:204px;transform:skew(-13deg);font-size:301px">'+('CITY<br>PACE' if v else 'TEMPO<br>RUN')+'</b><i style="bottom:55px;left:56px;font:34px monospace">SATURDAY　 /　 07:30　 /　 5 KM</i>')
    if n==4:
        mark='<path fill-rule="evenodd" d="M80 460V55H288A140 140 0 0 1 428 195C428 364 218 283 170 440V460ZM170 144V290C203 230 333 272 333 193Q333 144 280 144Z"/><path d="M194 462C275 313 389 405 440 285V379C364 475 300 397 242 462Z"/>'
        return board('#c3eae7' if v else '#003e57','#003e57' if v else '#98dfd1',svg(mark,'width:450px;left:470px;top:131px')+'<b style="left:425px;top:568px;font:223px Georgia;letter-spacing:-.065em">Река</b><i style="bottom:125px;left:478px;font:24px Arial;letter-spacing:8px">ДОМА У ВОДЫ</i>')
    return board('#25241f','#fffbeb',f'<img src="/photos/{"salon" if v else "atrium"}.webp" style="filter:brightness(.6) saturate(.55)"/>'+label('FORMA / ARCHITECTURE','EXHIBITION SERIES')+'<i style="left:35px;top:229px;font:231px Georgia;letter-spacing:-.07em">House of<br><em>Light</em></i><b style="font-size:262px;right:62px;bottom:56px;color:#edff76">0'+str(1+v)+'</b>')
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page(viewport={'width':1400,'height':1000})
    for n in range(6):
        for v in range(2):
            p.set_content('<base href="http://127.0.0.1:4192/"><style>'+style+'</style>'+render(n,v))
            p.evaluate('Promise.all([...document.images].map(img=>img.decode()))')
            p.screenshot(path=out/f"d{n}{'-alt' if v else ''}.jpg",quality=92)
    browser.close()
