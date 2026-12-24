# Crea la chiave che firma l'app Android. Si esegue UNA sola volta, sul tuo PC.
# Senza la stessa chiave gli aggiornamenti non si installano: conserva la cartella "App Chef chiave".
$ErrorActionPreference = 'Stop'
$dir = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'App Chef chiave'
$pfx = Join-Path $dir 'chiave.pfx'
if (Test-Path $pfx) { Write-Host "La chiave esiste gia' in $dir. Non la ricreo."; exit 1 }
New-Item -ItemType Directory -Force $dir | Out-Null
$byte = New-Object byte[] 24
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($byte)
$pass = -join ($byte | ForEach-Object { $_.ToString('x2') })
$cert = New-SelfSignedCertificate -Subject 'CN=App Chef' -Type Custom -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 -KeyExportPolicy Exportable -NotAfter (Get-Date).AddYears(30) -CertStoreLocation Cert:\CurrentUser\My
Export-PfxCertificate -Cert $cert -FilePath $pfx -Password (ConvertTo-SecureString $pass -AsPlainText -Force) | Out-Null
Remove-Item "Cert:\CurrentUser\My\$($cert.Thumbprint)" -DeleteKey
Set-Content (Join-Path $dir 'CHIAVE_PASSWORD.txt') $pass -NoNewline -Encoding ascii
Set-Content (Join-Path $dir 'CHIAVE_BASE64.txt') ([Convert]::ToBase64String([IO.File]::ReadAllBytes($pfx))) -NoNewline -Encoding ascii
Write-Host "Fatto. Copia il contenuto dei due file .txt nei segreti GitHub con lo stesso nome."
Write-Host "Non caricare questa cartella su GitHub e non inviarla a nessuno."
Invoke-Item $dir
