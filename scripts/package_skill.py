"""Validate and package the skill without third-party dependencies."""
from pathlib import Path
import re
import zipfile
ROOT = Path(__file__).resolve().parents[1]
SKILL_NAME = "render-ascii-canvas"
SKILL_DIR = ROOT / "skills" / SKILL_NAME

def validate() -> None:
    skill_file = SKILL_DIR / "SKILL.md"
    assert skill_file.is_file(), "SKILL.md is missing"
    text = skill_file.read_text(encoding="utf-8")
    match = re.match(r"\A---\n(.*?)\n---\n", text, re.DOTALL)
    assert match, "YAML frontmatter is missing or malformed"
    fields = re.findall(r"^([a-zA-Z][\w-]*):", match.group(1), re.MULTILINE)
    assert set(fields) == {"name", "description"}, f"Unexpected fields: {fields}"
    assert f"name: {SKILL_NAME}" in match.group(1), "Name does not match directory"
    assert "description: >-" in match.group(1), "Description is required"
    assert len(text.splitlines()) < 500, "SKILL.md must stay below 500 lines"
    for relative in re.findall(r"`((?:assets|references|scripts|evals)/[^`]+)`", text):
        assert (SKILL_DIR / relative).exists(), f"Missing resource: {relative}"

def package() -> Path:
    output = ROOT / "dist" / f"{SKILL_NAME}.skill"
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(SKILL_DIR.rglob("*")):
            if path.is_file():
                archive.write(path, path.relative_to(SKILL_DIR.parent))
    return output

if __name__ == "__main__":
    validate()
    print(f"Validated and packaged: {package()}")
