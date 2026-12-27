"""Reproduce the public case studies from the studio's own interfaces."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5186/').rstrip('/')
OUT = Path(__file__).resolve().parents[1] / "public" / "art" / "cases"
OUT.mkdir(exist_ok=True, parents=True)


def render(page, slug, mobile):
    page.goto(f"{BASE}/demo/{slug}/?motion=off", wait_until="networkidle")
    page.wait_for_selector(".demo h1")
    page.evaluate("document.fonts.ready")
    page.evaluate("Promise.all(Array.from(document.images, i => i.decode()))")
    page.evaluate("""async () => {
        const backgrounds = Array.from(document.querySelectorAll('.demo *')).flatMap(el =>
          [null, '::before', '::after'].map(pseudo => getComputedStyle(el, pseudo).backgroundImage))
        const urls = new Set(backgrounds.flatMap(bg => [...bg.matchAll(/url\("(.*?)"\)/g)].map(m => m[1])));
        for (const url of urls) {
          const image = new Image();
          image.src = url;
          try { await image.decode(); } catch { throw Error('Image did not decode: ' + url) }
        }
    }""")
    if mobile:
        page.screenshot(path=OUT / (slug + "-mobile.jpg"), quality=90, animations="disabled")
        return
    page.screenshot(path=OUT / (slug + "-overview.jpg"), quality=91, animations="disabled")
    if slug == "forma":
        page.locator(".floors button").nth(2).click()
        page.locator("#plot input").first.fill("17")
        section = ".editorial"
    elif slug == "shift":
        page.locator(".swatches button").nth(2).click()
        page.locator(".add").first.click()
        page.locator("[aria-label=Add]").click()
        section = "#drop"
    elif slug == "grid":
        page.locator(".tracks button").nth(1).click()
        page.locator(".pit select").first.select_option("2")
        section = ".timing"
    elif slug == "cotto":
        page.locator(".drink").last.click()
        page.locator(".recipe select").last.select_option("1")
        page.locator(".recipe button").last.click()
        section = "#menu"
    elif slug == "mint":
        page.locator(".ranges button").last.click()
        page.locator(".swap button").first.click()
        page.locator(".swap input").fill("3420")
        page.locator(".swap button").last.click()
        page.locator(".chart svg").hover(position={"x": 275, "y": 45})
        section = ".wallet"
    elif slug == "echo":
        page.locator(".priceHead button").last.click()
        page.locator(".plans button").last.click()
        section = "#plans"
    page.locator(section).first.evaluate("(el) => window.scrollTo(0,el.getBoundingClientRect().top + scrollY - 38)")
    page.wait_for_timeout(350)
    page.screenshot(path=OUT / (slug + "-detail.jpg"), quality=91, animations="disabled")


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    desktop = browser.new_page(viewport={"width": 1440, "height": 940}, reduced_motion="reduce")
    phone = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                             device_scale_factor=2, has_touch=True, reduced_motion="reduce")
    for name in ("forma", "shift", "grid", "cotto", "mint", "echo"):
        render(desktop, name, False)
        render(phone, name, True)
        print(name, flush=True)
    browser.close()
