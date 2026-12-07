# Shared E2E test lists sourced by scripts/test-image.sh (CI) and scripts/test-e2e-local.sh.
# Adding a new VIEWER_E2E_URL or RBAC/SHARING E2E file here ensures both CI and local runs execute it.

E2E_PUBLIC_TESTS=(
  test/home-agent-first.e2e.test.ts
  test/welcome.e2e.test.ts
  test/welcome-connect.e2e.test.ts
  test/verygist-v1.e2e.test.ts
  test/comment-package-host.e2e.test.ts
  test/comment-preview.e2e.test.ts
  test/package-preview.e2e.test.ts
  test/version-ui.e2e.test.ts
  test/version-ui.browser.test.ts
  test/feedback-browser.test.ts
  test/more-menu-browser.test.ts
  test/progressive-preview.browser.test.ts
  test/recent-home.e2e.test.ts
  test/document-viewer.e2e.test.ts
  test/agent-guide.e2e.test.ts
  test/official-version.e2e.test.ts
  test/remote-mcp.integration.test.ts
  test/publish-recovery.integration.test.ts
)

E2E_RBAC_TESTS=(
  test/platform-navigation.e2e.test.ts
  test/collection-folders.e2e.test.ts
  test/sharing-defaults.e2e.test.ts
  test/my-sites-sharing.e2e.test.ts
  test/bulk-sharing.e2e.test.ts
  test/rbac.e2e.test.ts
  test/account-navigation.e2e.test.ts
  test/navigation-performance.e2e.test.ts
  test/ux-completion.e2e.test.ts
  test/share-education.e2e.test.ts
  test/main-passcode.e2e.test.ts
)
