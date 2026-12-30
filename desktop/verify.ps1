param([string]$OutputRoot="release")
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$test='artifacts/zip-'+[guid]::NewGuid().ToString('N')
Expand-Archive -LiteralPath "$OutputRoot/Chess-Coach-Windows-x64.zip" -DestinationPath $test
$files=Get-ChildItem -LiteralPath $test -File -Recurse
foreach($file in $files){
 $rel=[IO.Path]::GetRelativePath("$PWD/$test",$file.FullName)
 if($rel -match 'chess-progress|IndexedDB|\.(json|pgn|wav|log|sqlite|ldb)$|User Data|smoke-test'){throw "Unexpected private file $rel"}
 $bytes=[IO.File]::ReadAllBytes($file.FullName)
 if([Text.Encoding]::UTF8.GetString($bytes).Contains($env:USERPROFILE)){throw "Absolute path $rel"}
 if((Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath "$OutputRoot/Shared/$rel").Hash){throw "Different $rel"}
 if($rel -match '^app' -and $rel -notmatch 'notices.txt' -and (Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath "$OutputRoot/Chess Coach/$rel").Hash){throw "Different app $rel"}
}
if($files.Count -ne (Get-ChildItem "$OutputRoot/Shared" -Recurse -File).Count){throw 'Missing assets'}
foreach($pair in @(@("$test/Chess Coach.exe","Chess Coach Community"),@("$OutputRoot/Chess Coach/Chess Coach.exe","Chess Coach"))){
 $text=[Text.Encoding]::Unicode.GetString([IO.File]::ReadAllBytes($pair[0]))
 if(!$text.Contains($pair[1]) -or $text.Contains('smoke-test.js')){throw 'Wrong executable'}
}
Write-Output "PASS $($files.Count) files verified after extraction. Shared and personal storage differ."
