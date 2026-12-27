import sys, base64, json
from pathlib import Path
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4192/'
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    p = browser.new_page(viewport=dict(width=1440,height=900), reduced_motion='reduce')
    p.set_default_timeout(7000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.context.grant_permissions(['clipboard-read','clipboard-write'])
    p.add_init_script("sessionStorage.setItem('bsya.tabMotion','off')")
    p.goto(base)
    p.wait_for_selector('.mast canvas')
    p.evaluate('document.fonts.ready')
    p.screenshot(path='qc_hero.png')
    p.locator('.silk canvas').screenshot(path='qc_ribbon.jpg', quality=92,
        style='header,.introText,.manifest,.silk:after { visibility:hidden!important }')
    for path in ['', 'video/', 'design/', 'telegram-nft/']:
        p.goto(base+path)
        p.wait_for_selector('h1')
        p.evaluate('document.fonts.ready')
        for width in [320,390,768,1024,1440,1920]:
            p.set_viewport_size(dict(width=width,height=844 if width<900 else 980))
            p.wait_for_timeout(120)
            overflow=p.evaluate("document.documentElement.scrollWidth-innerWidth")
            if overflow > 1: errors.append([path,width,overflow])
        print('layout',path,flush=True)
    assert p.locator('.fan a,.giftShelf a').count()==6
    p.goto(base+'design/')
    p.wait_for_selector('.designPiece')
    for option in p.locator('.designFilter button').all():
        option.click()
        assert p.locator('.designPiece').count() > 0
    p.locator('.designFilter button').first.click()
    for i in range(6):
        p.locator('.designPiece').nth(i).click()
        for b in p.locator('.screenOptions button').all():
            b.click()
            p.locator('img.detail').evaluate('el=>el.decode()')
        p.keyboard.press('Escape')
        p.wait_for_url(base+'design/')
    print('design gallery OK',flush=True)
    p.goto(base)
    p.click('.spotControls button:last-child')
    p.click('.spotOpen')
    p.wait_for_url('**/#case/shift')
    p.click('.caseBar [aria-label=Close]')
    p.wait_for_url(base)
    p.click('.viewMode button:last-child')
    for i in range(6):
        p.locator('.folioCard').nth(i).click()
        for button in p.locator('.screenOptions button').all():
            button.click()
            p.locator('.detail').evaluate('el=>el.decode()')
        p.click('.screenFrame')
        p.keyboard.press('Escape')
        p.wait_for_selector('.screenFrame[aria-expanded=false]')
        p.click('.copyLink')
        assert p.evaluate('navigator.clipboard.readText()')==p.url
        if i!=5:
            p.keyboard.press('Escape')
            p.wait_for_url(base)
    p.click('.storyText .primary')
    p.wait_for_selector('.referenceChip')
    p.fill('#q0','QC')
    p.locator('.field button').first.click()
    p.reload()
    p.wait_for_selector('.sheet')
    assert p.input_value('#q0')=='QC' and 'echo.ai' in p.inner_text('.sheet')
    p.click('.briefExports button')
    assert 'QC' in p.evaluate('navigator.clipboard.readText()')
    assert 'QC' in p.get_attribute('.sendBrief a','href')
    with p.expect_download() as dl: p.click('[download]')
    assert dl.value.suggested_filename=='BSYA.md'
    print('cases + brief OK',flush=True)
    p.set_viewport_size(dict(width=390,height=844))
    p.goto(base+'video/')
    p.wait_for_selector('.filmOpen')
    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('.mp4'))")
    for b in p.locator('.filters button').all(): b.click()
    p.locator('.filters button').first.click()
    for i in range(7):
        p.locator('.filmGrid .filmOpen').nth(i).click()
        p.wait_for_function('document.querySelector(".viewer video")?.currentTime>.15')
        p.click('[aria-label="Play / pause"]')
        p.fill('[aria-label=Time]','2')
        p.click('[aria-label=Sound]')
        assert p.locator('.viewer video').evaluate('v=>v.muted && v.paused && Math.abs(v.currentTime-2)<.15')
        p.click('[aria-label=Close]')
        p.wait_for_url(base+'video/')
    print('7 videos OK', flush=True)
    p.evaluate("window.scrollTo(0,0)")
    p.click('.burger')
    p.click('nav a:nth-child(3)')
    p.wait_for_selector('.fan')
    p.click('.tools .plain')
    p.wait_for_selector('html[lang=en] .fan')
    p.click('.tools .icon:not(.motionToggle):not(.burger)')
    p.wait_for_selector('html[data-theme=light] .fan')
    writes=[]
    def stub(r):
        if r.request.method=='PUT':
            if r.request.url.endswith('.json'):
                writes.append(json.loads(base64.b64decode(r.request.post_data_json['content'])))
            else:
                assert r.request.url.endswith('.jpg')
            r.fulfill(json={'content':{'sha':'second'},'commit':{'sha':'1234567'}})
        elif '/contents/' in r.request.url:
            content=Path('data',r.request.url.split('/')[-1].split('?')[0]).read_bytes()
            r.fulfill(json={'sha':'one','content':base64.b64encode(content).decode()})
        else: r.fulfill(json={'permissions':{'push':True}})
    password=Path('../bsya-production/.env.admin-password')
    if password.exists() and base.startswith('http://127.0.0.1:'):
        p.route('https://api.github.com/**',stub)
        p.goto(base+'admin/')
        p.fill('[name=password]',password.read_text().strip())
        p.fill('[name=token]','mock')
        p.click('form button')
        p.get_by_text('Отзывы',exact=True).click()
        p.get_by_text('Добавить отзыв',exact=True).click()
        for key in ['quote','author','project']: p.fill('[name='+key+']','QA')
        p.on('dialog',lambda d:d.accept())
        p.click('fieldset .primary')
        p.wait_for_selector('text=1234567')
        assert writes[0][0]['quote']=='QA'
        print('mock admin OK',flush=True)
        p.get_by_text('Графический дизайн',exact=True).click()
        p.get_by_text('Добавить работу',exact=True).click()
        row=p.locator('fieldset .panel').last
        for key in ['title','category','task','solution']:
            row.locator('[name='+key+']').fill('Test')
        row.locator('input[type=file]').first.set_input_files('public/art/design/d0.jpg')
        row.locator('input[type=file]').last.set_input_files('public/art/design/d1.jpg')
        p.click('fieldset .primary')
        p.wait_for_selector('text=1234567')
        assert writes[-1][-1]['cover'].startswith('art/') and len(writes[-1][-1]['screens'])==1
        print('design upload OK',flush=True)
    print(errors,flush=True)
    assert not errors
    browser.close()
