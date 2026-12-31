$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
$tools="$pwd/artifacts/android"
$java=if($env:JAVA_HOME){"$env:JAVA_HOME/bin"}else{'C:/Program Files/Java/jdk-21/bin'}
$src="$pwd/desktop/android"
$out="$pwd/release/Chess-Coach-Android.apk"
$site="$pwd/artifacts/mobile/site"
$work="$tools/build-$([guid]::NewGuid().ToString('N'))"
$api="$tools/android.jar"
$sign="$tools/apksig-8.7.3.jar"
$keys=Join-Path $env:LOCALAPPDATA 'ChessCoachSigning'
foreach($dir in 'classes','res/drawable-nodpi','dex','bin'){New-Item -ItemType Directory -Path "$work/$dir" -Force | Out-Null}
foreach($entry in @{
 'android.jar'='EE568219AA3754977207A8FD849FDBF3A299658DD26DD0907D39CA830587F8AA'
 'aapt2-8.7.3-12006047-windows.jar'='9406AF8E4742DA01E4CE65773E23BDA40ED5F599917B38CACC261C9BA0952331'
 'apksig-8.7.3.jar'='C070ED1394629D74641AA0906F60B2FFA1EE77E6366A1F93437F59717B1AEB89'
 'r8-8.7.18.jar'='58366F77067207C39A17D469DE7B05701D2877212A9C55201BCB0AF43E59E903'
}.GetEnumerator()){
 if((Get-FileHash "$tools/$($entry.Key)").Hash -ne $entry.Value){throw "Check tool $($entry.Key)"}
}
[IO.Compression.ZipFile]::ExtractToDirectory("$tools/aapt2-8.7.3-12006047-windows.jar","$work/bin")
$aapt="$work/bin/aapt2.exe"
Copy-Item "$site/icon-512.png" "$work/res/drawable-nodpi/coach.png"
& $aapt compile --dir "$work/res" -o "$work/res.zip"
& $aapt link -o "$work/base.apk" -I $api --manifest "$src/AndroidManifest.xml" "$work/res.zip"
& "$java/javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath $api -d "$work/classes" "$src/Coach.java"
$classes=(Get-ChildItem "$work/classes" -Recurse -Filter *.class).FullName
& "$java/java.exe" -cp "$tools/r8-8.7.18.jar" com.android.tools.r8.D8 --min-api 26 --lib $api --output "$work/dex" $classes
$zip=[IO.Compression.ZipFile]::Open("$work/base.apk",'Update')
try{
 foreach($asset in Get-ChildItem $site -Recurse -File){
  $name='assets/'+[IO.Path]::GetRelativePath($site,$asset.FullName).Replace('\','/')
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$asset.FullName,$name) | Out-Null
 }
 [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$work/dex/classes.dex","classes.dex") | Out-Null
}finally{$zip.Dispose()}
& "$java/javac.exe" -cp $sign -d $work "$src/Sign.java"
if(!(Test-Path $keys)){
 New-Item -ItemType Directory -Path $keys | Out-Null
 $secret=[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(36))
 $secret | ConvertTo-SecureString -AsPlainText -Force | ConvertFrom-SecureString | Set-Content "$keys/signing.dpapi"
 $env:COACH_SIGN_PASS=$secret
 try{
  & "$java/keytool.exe" -genkeypair -alias coach -keyalg RSA -keysize 3072 -validity 12000 -dname 'CN=Chess Coach Android' -storetype PKCS12 -keystore "$keys/coach.p12" -storepass:env COACH_SIGN_PASS
 }finally{Remove-Item Env:COACH_SIGN_PASS}
}
$env:COACH_SIGN_PASS=[Net.NetworkCredential]::new('',(Get-Content "$keys/signing.dpapi" | ConvertTo-SecureString)).Password
try{
 & "$java/java.exe" -cp "$work;$sign" Sign "$keys/coach.p12" "$work/base.apk" "$work/verified.apk"
}finally{Remove-Item Env:COACH_SIGN_PASS}
$details=& $aapt dump badging "$work/verified.apk"
if($details -match '^uses-permission' -or !($details -match 'launchable-activity:')){throw 'Unexpected permissions or missing launcher'}
$details | Select-String '^(package:|sdkVersion|targetSdkVersion|launchable-activity:)'
$apk=[IO.Compression.ZipFile]::OpenRead("$work/verified.apk")
try{
 if($apk.Entries.FullName -match '\\'){throw 'Invalid Android path'}
 foreach($asset in Get-ChildItem $site -Recurse -File){
  $name='assets/'+[IO.Path]::GetRelativePath($site,$asset.FullName).Replace('\','/')
  $stream=$apk.GetEntry($name).Open()
  try{if((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash $asset.FullName).Hash){throw "Mismatch: $name"}}finally{$stream.Dispose()}
 }
 Write-Output 'PASS all bundled assets'
}finally{$apk.Dispose()}
Copy-Item "$work/verified.apk" $out
(Get-FileHash $out).Hash
