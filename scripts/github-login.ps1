# Signs you into GitHub for Git (HTTPS) using Git Credential Manager.
# A browser window opens — approve access, then push from this repo:
#   git push -u origin main
#
# Requires: Git for Windows with Git Credential Manager (default on recent installs).

Write-Host "Opening GitHub sign-in..."
git credential-manager github login
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Next: git push -u origin main"
} else {
    Write-Host "Login failed or was cancelled. See README.md -> Push to your GitHub -> Authentication"
    exit $LASTEXITCODE
}
