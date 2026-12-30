$ErrorActionPreference='Stop'
$rows=Get-Content content/trainers/technique/positions.json -Raw | ConvertFrom-Json
$results=[ordered]@{}
foreach($p in $rows[6..11]){
 foreach($m in $p.moves){
  $f=[uri]::EscapeDataString($m.before)
  $cached="artifacts/tb-$($p.id)-$($p.moves.IndexOf($m)).json"
  if(!(Test-Path $cached)){
    $r=Invoke-RestMethod -Uri "https://tablebase.lichess.ovh/standard?fen=$f" -UserAgent 'ChessCoachStudy/1.0' -TimeoutSec 15
    $r | ConvertTo-Json -Depth 6 | Set-Content $cached -Encoding ascii
    Start-Sleep -Milliseconds 1100
  }else{$r=Get-Content $cached -Raw | ConvertFrom-Json}
  $map=[ordered]@{}
  foreach($move in $r.moves){$map[$move.uci]=$move.category}
  $results[$m.before]=@{result=$r.category;after=$map}
  Write-Output "$($p.id) $($m.san) $($r.category) $($map[$m.lan])"
 }
}
$results | ConvertTo-Json -Depth 5 | Set-Content content/trainers/technique/tablebase.json -Encoding ascii
