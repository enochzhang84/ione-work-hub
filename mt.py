import asyncio,os
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True);c=await b.new_context(viewport={"width":1280,"height":1000});pg=await c.new_page()
    errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("http://localhost:8080");await pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[os.environ["LOVABLE_BROWSER_SUPABASE_STORAGE_KEY"],os.environ["LOVABLE_BROWSER_SUPABASE_SESSION_JSON"]])
    await pg.goto("http://localhost:8080/app");await pg.wait_for_timeout(8000)
    btns=await pg.locator("header button, button[aria-label]").evaluate_all("e=>e.map(x=>x.getAttribute('aria-label')||x.innerText).slice(0,15)");print(btns)
    await pg.locator("button[aria-label*='Quick'], button[aria-label*='快捷']").first.click();await pg.wait_for_timeout(800)
    await pg.get_by_role("button",name="我的工具").or_(pg.get_by_role("button",name="My Tools")).first.click();await pg.wait_for_timeout(6000)
    await pg.screenshot(path="d1.png");print("url",pg.url)
    await pg.get_by_role("dialog").get_by_text("换算工具").first.click();await pg.wait_for_timeout(800)
    await pg.get_by_role("dialog").get_by_text("米换算器",exact=True).first.click();await pg.wait_for_timeout(3000)
    await pg.screenshot(path="d2.png")
    await pg.get_by_role("button",name="返回工具列表").click();await pg.get_by_role("dialog").get_by_text("驾照宝典").first.click();await pg.wait_for_timeout(500)
    await pg.get_by_role("dialog").get_by_text("小型车 C1 模拟考试").first.click();await pg.wait_for_timeout(500)
    await pg.get_by_role("dialog").get_by_text("小型车 C1 题库").first.click();await pg.wait_for_timeout(1000);await pg.screenshot(path="d3.png")
    await pg.keyboard.press("Escape");await pg.wait_for_timeout(500);print("dialogs",await pg.get_by_role("dialog").count(),pg.url)
    print("errors",errs);await b.close()
asyncio.run(main())
