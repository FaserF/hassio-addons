"""Text cleanup and notice constants for standardize_readmes.py."""

import re

WEBSERVER_INTEGRATION_NOTICE = """
## 🏠 Home Assistant Integration

This Home Assistant App supports the **Webserver App** integration for Home Assistant.
The integration is automatically installed/updated when the App starts.

For more information and configuration details, please refer to the [Integration Documentation](https://faserf.github.io/ha-webserver/).
"""

WEBSERVER_ADDONS = ["apache2", "apache2-minimal", "apache2-minimal-mariadb", "nginx"]


def check_domain(s, domains):
    """Check if any of the domains exist in the string with proper boundaries."""
    for domain in domains:
        # Escaping dots for regex and checking for word boundaries or non-domain chars
        # This prevents matches like trusted.com.attacker.com
        pattern = r"(?:^|[\s\"'\(])(?:https?://)?(?:[^/\s@]+\.)?" + re.escape(domain) + r"(?:/|\s|$|[\"' \)])"
        if re.search(pattern, s, re.IGNORECASE):
            return True
    return False


def clean_existing_content(content):
    """Clean existing content by stripping headers, badges, alerts, conflict markers, and stopping at Configuration."""
    # Pre-strip git conflict markers and artifacts
    content = re.sub(r"<<<<<<<[^\n]*\n[\s\S]*?>>>>>>>[^\n]*\n?", "", content)
    content = re.sub(r"^(?:<{7}|={7}|>{7})[^\n]*$", "", content, flags=re.MULTILINE)

    # Pre-strip existing DEPRECATION_NOTICE blocks and stray marker tags
    content = re.sub(
        r"<!--\s*DEPRECATION_NOTICE\s*-->[\s\S]*?<!--\s*/DEPRECATION_NOTICE\s*-->\s*",
        "",
        content,
        flags=re.IGNORECASE,
    )
    content = re.sub(
        r"^\s*<!--\s*/?DEPRECATION_NOTICE\s*-->\s*$",
        "",
        content,
        flags=re.MULTILINE | re.IGNORECASE,
    )
    content = re.sub(
        r"^\s*>?\s*Unsupported\s*-\s*.*\(Unsupported\)\s*$",
        "",
        content,
        flags=re.MULTILINE | re.IGNORECASE,
    )

    # Pre-strip all alert/notice blocks (> [!CAUTION], > [!WARNING], etc.)
    content = re.sub(
        r">\s*\[!(?:CAUTION|WARNING|NOTE|TIP|IMPORTANT)\][\s\S]*?(?=\n\n\S|\n##|\Z)", "", content, flags=re.IGNORECASE
    )
    content = re.sub(
        r">\s*\*\*.*?(?:Beta|Experimental|Development|UNSUPPORTED).*?\*\*[\s\S]*?(?=\n\n\S|\n##|\Z)",
        "",
        content,
        flags=re.IGNORECASE,
    )
    content = re.sub(r"^##\s*(?:📖\s*)?About\s*$", "", content, flags=re.MULTILINE | re.IGNORECASE)

    HEADERS_TO_SKIP = [
        "## ❤️ Support This Project",
        "## 🏠 Home Assistant Integration",
        "## 🐛 Report a Bug",
        "## 💡 Feature Request",
        "## 🛠️ Usage & Integration",
        "## ⚠️ IMPORTANT DISCLAIMERS",
        "## 🧰 Hardware Requirements",
        "## Hardware Requirements",
        "## Requirements",
        "## 🧰 Versions",
        "## Versions",
        "## 📚 Documentation",
        "## 👨‍💻 Credits & License",
        "## Credits",
        "## License",
        "## ⚙️ Configuration",
        "## Configuration",
        "### Options",
    ]

    lines = content.splitlines()
    cleaned_lines = []
    skip_mode = True
    skip_block = False

    for line in lines:
        sline = line.strip()

        # Always skip conflict markers, alert lines or duplicated notice fragments
        if (
            sline.startswith("<<<<<<<")
            or sline.startswith("=======")
            or sline.startswith(">>>>>>>")
            or "Updated upstream" in sline
            or "Stashed changes" in sline
            or sline.startswith("> [!")
            or sline.startswith("[!")
            or "Experimental / Beta Status" in sline
            or "primarily developed for personal use" in sline
            or "In-Development Add-on" in sline
            or "Development / Edge Channel Only" in sline
            or "UNSUPPORTED ADD-ON" in sline
            or "hosted within a private repository" in sline
            or "excluded from the stable repository" in sline
        ):
            continue

        # --- TOP LEVEL SKIPPING (Header info) ---
        if skip_mode:
            if not sline:
                continue

            # Detect Badges
            if "]" in sline and (
                "badge" in sline
                or check_domain(
                    sline,
                    ["shields.io", "my.home-assistant.io", "github.com", "ko-fi.com"],
                )
            ):
                continue

            # Detect Title
            if sline.startswith("# "):
                continue

            # Detect Logo
            if "![Logo]" in sline or "logo.png" in sline or "icon.png" in sline or "<img src=" in sline:
                continue

            # Detect Quotes/Description (Common at top)
            if sline.startswith(">"):
                continue

            # Detect HR
            if sline == "---" or sline == "***":
                continue

            # Check for header start that indicates content
            # If we see "## About", skip the header line but start content mode
            if sline.startswith("## About") or sline.startswith("## 📖 About"):
                skip_mode = False
                continue

            # If we see any other header, check if it should be skipped before entering content mode
            if sline.startswith("##"):
                skip_mode = False
                if any(sline.startswith(h) for h in HEADERS_TO_SKIP):
                    skip_block = True
                    continue
                cleaned_lines.append(line)
                continue

            # Filter old top navigation / doc link line to avoid duplicates
            if "DOCS.md)" in sline and "CHANGELOG.md)" in sline:
                continue

            # Normal text -> Content (e.g. usage instructions)
            skip_mode = False
            cleaned_lines.append(line)

        else:
            # --- CONTENT PROCESSING (AGGRESSIVE) ---
            if any(sline.startswith(h) for h in HEADERS_TO_SKIP):
                skip_block = True
                continue

            # If we were skipping a block and hit a NEW header NOT in HEADERS_TO_SKIP, stop skipping
            if skip_block:
                if sline.startswith("##"):
                    if not any(sline.startswith(h) for h in HEADERS_TO_SKIP):
                        skip_block = False
                    else:
                        continue  # Still in a skippable header
                else:
                    continue  # Still in content of a skippable header

            # Filter H1 titles inside body (Artifacts)
            if sline.startswith("# "):
                continue

            # Filter Badges/Logos inside content body
            if "]" in sline and ("badge" in sline or check_domain(sline, ["shields.io", "my.home-assistant.io"])):
                continue
            if "![Logo]" in sline or "logo.png" in sline or "<img src=" in sline:
                continue

            # Filter HRs in content to avoid stacking separators
            if sline == "---" or sline == "***":
                continue

            # Fix duplicates: If line matches our standard Badge line exactly, remove it.
            if "my.home-assistant.io/badges/supervisor_addon.svg" in sline:
                continue

            # Filter legacy markdown reference badges (e.g. ![...][...-shield])
            if re.search(r"!\[.*\]\[.*-shield\]", sline, re.IGNORECASE):
                continue

            # Filter old top navigation / doc link line to avoid duplicates
            if "DOCS.md)" in sline and "CHANGELOG.md)" in sline:
                continue

            cleaned_lines.append(line)

    # Remove leading/trailing empty lines
    while cleaned_lines and not cleaned_lines[0].strip():
        cleaned_lines.pop(0)
    while cleaned_lines and not cleaned_lines[-1].strip():
        cleaned_lines.pop()

    return "\n".join(cleaned_lines)
