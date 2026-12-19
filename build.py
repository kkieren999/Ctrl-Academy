"""Build a standalone classroom copy with no runtime dependencies."""
import base64
import json
import mimetypes
from pathlib import Path


def inline(path):
    mime = mimetypes.guess_type(path.name)[0]
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


assets = Path("assets")
images = {path.stem: inline(path) for path in sorted(assets.glob("*.png"))}
html = Path("index.html").read_text().replace("?v=path10", "")
css = Path("style.css").read_text()
html = html.replace('<link rel="stylesheet" href="style.css" />', f"<style>{css}</style>")
html = html.replace('<link rel="stylesheet" href="journey.css" />', "<style>" + Path("journey.css").read_text() + "</style>")
html = html.replace('<link rel="stylesheet" href="settings.css" />', "<style>" + Path("settings.css").read_text() + "</style>")
html = html.replace('<link rel="stylesheet" href="simulator.css" />', "<style>" + Path("simulator.css").read_text() + "</style>")
html = html.replace('<link rel="stylesheet" href="academy.css" />', "<style>" + Path("academy.css").read_text() + "</style>")
html = html.replace('<link rel="stylesheet" href="password.css" />', "<style>" + Path("password.css").read_text() + "</style>")
html = html.replace('<link rel="stylesheet" href="multitask.css" />', "<style>" + Path("multitask.css").read_text() + "</style>")
html = html.replace('<link rel="stylesheet" href="classroom.css" />', "<style>" + Path("classroom.css").read_text() + "</style>")
for script in ["icons.js", "rescue.js", "journey.js", "desktop.js", "simulator.js", "word.js", "app.js", "learning.js", "demo.js", "controls.js", "classroom.js", "office-lab.js", "workshops.js", "password.js", "windows.js", "browsing.js", "workspace.js", "multitask.js", "pathways.js", "checks.js", "academy.js", "practice.js"]:
    source = Path(script).read_text()
    html = html.replace(f'<script src="{script}"></script>', f"<script>{source}</script>")
html = html.replace('const asset = (n) => "assets/" + n + ".png";',
                    'const pictures = ' + json.dumps(images) + '; const asset = n => pictures[n];')
for path in sorted(assets.iterdir()):
    if path.suffix == ".txt":
        html += "<!--\n" + path.read_text() + "\n-->"
    elif path.suffix != ".png":
        html = html.replace(str(path), inline(path))
Path("Ctrl-Academy.html").write_text(html)
