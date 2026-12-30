$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
function Assert-CoachClosed {
 if(Get-Process -Name 'Chess Coach' -ErrorAction SilentlyContinue){throw 'Close Chess Coach before releasing. No profiles will be replaced.'}
}
function Read-CoachState {
 $value=& "$stage/StateCheck/Chess Coach.exe"
 if($LASTEXITCODE -ne 0 -or $value -notmatch '^"STATE [0-9]+ [0-9a-f]{64}"$'){throw 'Could not verify the personal profile'}
 return $value
}
Assert-CoachClosed
$tag=[guid]::NewGuid().ToString('N')
$stage="artifacts/build-$tag"
$backup="artifacts/previous/$tag"
$names=@('Chess Coach','Shared','Chess-Coach-Windows-x64.zip')
$lock=[Threading.Mutex]::new($false,'Local\ChessCoach.Release')
if(!$lock.WaitOne(0)){throw 'Another release is running'}
try{
 & ./desktop/package.ps1 -OutputRoot $stage -StateCheck
 $before=Read-CoachState
 & ./desktop/package.ps1 -OutputRoot $stage -TestBuild
 & "$stage/Test/Chess Coach.exe"
 if($LASTEXITCODE){throw 'Offline Windows test failed'}
 & ./desktop/package.ps1 -OutputRoot $stage -Personal
 & ./desktop/package.ps1 -OutputRoot $stage
 & ./desktop/verify.ps1 -OutputRoot $stage
 Assert-CoachClosed
 if((Read-CoachState) -ne $before){throw 'Profile changed during checks. Release cancelled.'}
 New-Item -ItemType Directory -Force $backup,release | Out-Null
 $old=@()
 $installed=@()
 try{
  foreach($n in $names){
   if(Test-Path -LiteralPath "release/$n"){
    Move-Item -LiteralPath "release/$n" -Destination "$backup/$n"
    $old+=$n
   }
   Move-Item -LiteralPath "$stage/$n" -Destination "release/$n"
   $installed+=$n
  }
  & ./desktop/verify.ps1
  if((Read-CoachState) -ne $before){throw 'Profile fingerprint changed.'}
 }catch{
  foreach($n in $installed){Move-Item -LiteralPath "release/$n" -Destination "$stage/$n"}
  foreach($n in $old){Move-Item -LiteralPath "$backup/$n" -Destination "release/$n"}
  throw
 }
 Write-Output "PASS both builds and unchanged player records. Prior packages in $backup"
}finally{
 $lock.ReleaseMutex()
 $lock.Dispose()
}
