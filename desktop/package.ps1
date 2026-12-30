param([string]$OutputRoot="release",[switch]$StateCheck,[switch]$Migrate,[switch]$TestBuild,[switch]$Personal)
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$sdk='artifacts/wv/sdk'
if(!(Test-Path "$sdk/lib/net462/Microsoft.Web.WebView2.Core.dll")){throw 'Restore WebView2 SDK first'}
$kind=if($StateCheck){'StateCheck'}elseif($Migrate){'Migration'}elseif($TestBuild){'Test'}elseif($Personal){'Chess Coach'}else{'Shared'}
if($OutputRoot -notmatch '^(release|artifacts/build-[a-f0-9]{32})$'){throw 'Invalid staging folder'}
$out="$OutputRoot/$kind"
if(Test-Path $out){
 New-Item -ItemType Directory -Force artifacts/previous | Out-Null
 Move-Item -LiteralPath $out -Destination ("artifacts/previous/"+$kind+"-"+[guid]::NewGuid().ToString('N'))
}
foreach($d in @('app/assets','app/engine','app/pieces','licenses','runtimes/win-x64/native')){
 New-Item -ItemType Directory -Force "$out/$d" | Out-Null
}
foreach($file in 'index.html','manifest.webmanifest','icon-192.png','icon-512.png','notices.txt'){
 Copy-Item "dist/$file" "$out/app"
}
Copy-Item dist/assets/*.js,dist/assets/*.css,dist/assets/*.png "$out/app/assets"
Copy-Item dist/pieces/*.svg,dist/pieces/LICENSE,dist/pieces/SOURCE.txt "$out/app/pieces"
if($Personal){Copy-Item dist/sounds "$out/app" -Recurse}
else{
 $notice=[IO.File]::ReadAllText("$PWD/dist/notices.txt")
 $notice=$notice.Substring(0,$notice.IndexOf('Chess Coach board sounds'))+$notice.Substring($notice.IndexOf('Livius by Kmar'))
 Set-Content "$out/app/notices.txt" $notice -Encoding utf8
}
Copy-Item node_modules/stockfish/bin/stockfish-19-lite-single.js,node_modules/stockfish/bin/stockfish-19-lite-single.wasm "$out/app/engine"
Copy-Item node_modules/stockfish/Copying.txt "$out/licenses/Stockfish-GPL.txt"
Copy-Item desktop/engine-source "$out/licenses" -Recurse
Copy-Item desktop/Start.txt $out
Copy-Item "$sdk/LICENSE.txt","$sdk/NOTICE.txt" "$out/licenses"
Copy-Item "$sdk/runtimes/win-x64/native/WebView2Loader.dll" "$out/runtimes/win-x64/native"
foreach($lib in 'Core','WinForms'){Copy-Item "$sdk/lib/net462/Microsoft.Web.WebView2.$lib.dll" $out}
$flags=@('/target:winexe')
if($Personal){$flags+='/define:PERSONAL'}
if($StateCheck){$flags=@('/target:exe','/define:SMOKE;PERSONAL;STATE');Copy-Item desktop/state.js "$out/smoke-test.js"}
if($Migrate){$flags=@('/target:exe','/define:SMOKE;PERSONAL;MIGRATE');Copy-Item desktop/migrate.js "$out/smoke-test.js"}
if($TestBuild){$flags=@('/target:exe','/define:SMOKE');Copy-Item desktop/smoke-test.js $out}
& "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /platform:x64 /optimize+ /win32icon:desktop\coach.ico @flags "/out:$PWD\$out\Chess Coach.exe" "/r:$PWD\$out\Microsoft.Web.WebView2.Core.dll" "/r:$PWD\$out\Microsoft.Web.WebView2.WinForms.dll" /r:System.Windows.Forms.dll /r:System.Drawing.dll desktop\Coach.cs
if($LASTEXITCODE){throw 'Compilation failed'}
if(!$Personal -and !$TestBuild -and !$Migrate -and !$StateCheck){
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 $zip="$PWD/$OutputRoot/Chess-Coach-Windows-x64.zip"
 $temp="$zip."+[guid]::NewGuid().ToString('N')
 [IO.Compression.ZipFile]::CreateFromDirectory("$PWD/$out",$temp)
 Move-Item -LiteralPath $temp -Destination $zip -Force
}


