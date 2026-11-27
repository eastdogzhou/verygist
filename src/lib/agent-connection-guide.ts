// Shell examples and client configuration share one deployment address. Never interpolate
// request-derived values into shell syntax or JSON without encoding them for that format.
const shell = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;
export function guideCommands(base: string, token = "YOUR_TOKEN") {
  const address = shell(base);
  return {
    install: "npm install -g @verygist/cli",
    login: `verygist login --base ${address}`,
    token: `export ARTIFACT_SITE_URL=${address}\nprintf 'Token: '; read -r -s ARTIFACT_SITE_TOKEN; printf '\\n'\nexport ARTIFACT_SITE_TOKEN`,
    verify: `verygist whoami --base ${address}`,
    publish: `verygist publish dist/ --base ${address} --share none`,
    more: `verygist find --base ${address}\nverygist find "report" --base ${address}\nverygist read YOUR_SITE_SLUG --base ${address}\nverygist update YOUR_SITE_SLUG dist/ --base ${address}`,
    endpoint: `${base.replace(/\/$/, "")}/mcp`,
    cursor: JSON.stringify({ mcpServers: { verygist: { url: `${base.replace(/\/$/, "")}/mcp`, headers: { Authorization: `Bearer ${token}` } } } }, null, 2),
    /** No credential: a client with OAuth support discovers this server's sign-in from the address alone. */
    cursorOauth: JSON.stringify({ mcpServers: { verygist: { url: `${base.replace(/\/$/, "")}/mcp` } } }, null, 2),
  };
}
