import importlib.util
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SYNC_SCRIPT_PATH = REPO_ROOT / ".scripts" / "sync_edge_versions.py"
BUMP_SCRIPT_PATH = REPO_ROOT / ".scripts" / "bump_version.py"

spec = importlib.util.spec_from_file_location("sync_edge_versions", SYNC_SCRIPT_PATH)
assert spec is not None and spec.loader is not None
sync_edge_versions = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync_edge_versions)
parse_semver = sync_edge_versions.parse_semver
parse_version_tuple = sync_edge_versions.parse_version_tuple

if str(REPO_ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(REPO_ROOT / "scripts"))

bump_spec = importlib.util.spec_from_file_location("bump_version", BUMP_SCRIPT_PATH)
assert bump_spec is not None and bump_spec.loader is not None
bump_version_mod = importlib.util.module_from_spec(bump_spec)
bump_spec.loader.exec_module(bump_version_mod)


class TestSyncEdgeVersions(unittest.TestCase):
    def test_parse_semver(self):
        self.assertEqual(parse_semver("2.1.8"), (2, 1, 8))
        self.assertEqual(parse_semver("2.1.8-dev-20261102-1338-325a5ef"), (2, 1, 8))
        self.assertEqual(parse_semver("v1.3.8-dev"), (1, 3, 8))
        self.assertEqual(parse_semver("0.1.0"), (0, 1, 0))
        self.assertTrue(parse_semver("1.3.8-dev") > parse_semver("1.3.7"))
        self.assertFalse(parse_semver("2.1.8-dev") > parse_semver("2.1.8"))

    def test_parse_version_tuple_hotfix(self):
        self.assertEqual(parse_version_tuple("2.2.0.1"), (2, 2, 0, 1))
        self.assertTrue(parse_version_tuple("2.2.0.1") > parse_version_tuple("2.2.0"))
        self.assertTrue(parse_version_tuple("2.2.1-dev") > parse_version_tuple("2.2.0.1"))

    def test_bump_version_parse_hotfix_and_dev_paths(self):
        self.assertEqual(bump_version_mod.parse_version("2.2.0.1"), (2, 2, 0, 1, False))
        self.assertEqual(
            bump_version_mod.parse_version("0.1.5-dev-20261202-0700-abc1234"),
            (0, 1, 5, 0, True),
        )
        paths = bump_version_mod._candidate_addon_paths("googlehome")
        self.assertIn("googlehome", paths)
        self.assertIn(".dev/googlehome", paths)


if __name__ == "__main__":
    unittest.main()
