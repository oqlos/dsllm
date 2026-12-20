"""Acceptance checks for a locally generated, trusted offline distribution only."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def check(browser, source, width, output):
    context = browser.new_context(
        viewport={"width": width, "height": 940},
        offline=True,
        reduced_motion="reduce",
        accept_downloads=True,
    )
    page = context.new_page()
    page.set_default_timeout(60000)
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: (
            requests.append(r.url[:100])
            if r.url.startswith(("http:", "https:"))
            else None
        ),
    )
    try:
        page.goto(source.resolve().as_uri(), wait_until="commit")
        page.locator("iframe").wait_for()
        frame = page.frames[-1]
        top = frame.locator("section > .pv")
        top.locator(":scope > nav").wait_for()
        for b in top.locator(":scope > nav > button").all()[:3]:
            b.click()
            top.locator(".pv-doc").wait_for()
            assert frame.evaluate(
                "document.documentElement.scrollWidth <= innerWidth+1"
            )
        frame.get_by_role("button", name="Wdrożenia", exact=True).click()
        nested = top.locator(".pv .pv-stage")
        rail = top.locator(":scope > .pv-rail button")
        assert rail.count() == 3
        for n in range(3):
            button = rail.nth(n)
            label = button.inner_text()
            if n:
                button.click()
            nested.locator(".pv-shot").wait_for()
            assert label in top.locator(":scope > .pv-stage > .spread h3").inner_text()
            frame.wait_for_function(
                "document.querySelector('.pv-shot')?.naturalWidth > 0"
            )
            assert frame.evaluate(
                "document.documentElement.scrollWidth <= innerWidth+1"
            )
            if output:
                page.screenshot(
                    path=str(output / f"reader-{width}-{n}.jpg"),
                    type="jpeg",
                    quality=86,
                )
            frame.get_by_role("button", name="Projekt demo", exact=True).click()
            field = nested.locator("input[type=password]")
            field.fill("Nieprawidłowe-hasło")
            field.press("Enter")
            nested.locator('[role="alert"]').wait_for()
            assert not nested.locator(".pv-chip").count()
            field.fill("Projekt-demo-34!")
            field.press("Enter")
            nested.locator(".pv-chip").first.wait_for()
            if "CNC" in label:
                assert "800 × 480" in nested.inner_text(), nested.inner_text()[:380]
                assert not nested.locator(".pv-warn").count()
                assert nested.locator("canvas").count() == 1
            if "Kuchnie" in label:
                assert nested.locator(".pv-img").count() == 2
                assert "wariant-2" in nested.locator("table").first.inner_text()
            if "Serwis" in label:
                assert "wyważenie" in nested.inner_text()
            assert frame.evaluate(
                "document.documentElement.scrollWidth <= innerWidth+1"
            )
            frame.get_by_role("button", name="Zablokuj", exact=True).click()
            assert field.input_value() == "" and not frame.locator(".pv-secret").count()
            print("PASS", width, label, flush=True)
        frame.get_by_role("button", name="Zamówienia", exact=True).click()
        assert rail.count() == 4
        for i in range(4):
            rail.nth(i).click()
            block = top.locator(":scope > .pv-stage")
            block.get_by_text("Pobierz zamówienie SVGDoc", exact=True).wait_for()
            frame.wait_for_function(
                "document.querySelector('.pv-shot')?.naturalWidth > 0"
            )
            assert "Odbiór przez klienta" in block.inner_text()
            assert "Prowizja 8%" in block.inner_text()
            assert (block.locator("canvas").count() == 1) == (i == 1)
            assert frame.evaluate(
                "document.documentElement.scrollWidth <= innerWidth+1"
            )
            if output and i == 0:
                page.screenshot(
                    path=str(output / f"orders-{width}.jpg"), type="jpeg", quality=84
                )
        print("PASS", width, "4 orders, DXF and fees", flush=True)
        top.locator(":scope > nav button").last.click()
        assert top.locator(":scope > .pv-stage .pv-row").count() >= 6
        assert not errors and not requests, (errors, requests)
    except Exception:
        print(
            "FAIL",
            errors,
            requests,
            page.frames[-1].locator("body").inner_text()[:750],
            flush=True,
        )
        if output:
            page.screenshot(path=str(output / "failure.jpg"), type="jpeg", quality=85)
        raise
    finally:
        context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Local trusted DSLLM distribution")
    parser.add_argument("--screens", type=Path)
    args = parser.parse_args()
    if args.screens:
        args.screens.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("SW26_CHROMIUM"),
            args=[
                "--disable-dev-shm-usage",
                "--disable-gpu",
                "--disable-software-rasterizer",
                "--renderer-process-limit=1",
                "--enable-low-end-device-mode",
                "--disable-features=BackForwardCache",
            ],
        )
        print("Chromium", browser.version, flush=True)
        for width in (1152, 360):
            check(browser, args.source, width, args.screens)
        passive = browser.new_context(
            viewport={"width": 960, "height": 510},
            offline=True,
            java_script_enabled=False,
        )
        page = passive.new_page()
        page.goto(args.source.resolve().as_uri(), timeout=60000)
        assert len(page.frames) == 1 and page.locator("svg text").count() > 0
        print("PASS offline cover", flush=True)
        passive.close()
        browser.close()
