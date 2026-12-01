$sp = 'C:\Users\Moi\AppData\Local\Temp\claude\f818cf2a281b5cc3\ec5e4c2a-9970-4e67-805e-73bd290bf57c\scratchpad'
$cli = Join-Path $sp 'wcpp\Release\whisper-cli.exe'
$model = Join-Path $sp 'wmodel\turbo-q5.bin'
$ff = "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
foreach ($i in $args) {
    $wav = "audio\audio$i.wav"
    & $ff -y -loglevel error -i "audio\audio$i.mp3" -ar 16000 -ac 1 -c:a pcm_s16le $wav
    $t0 = Get-Date
    & $cli -m $model -f $wav -l ar -t 6 -ml 1 -sow -oj -of "audio\audio$i.words" -np 2>$null | Out-Null
    "audio$i done in $([int]((Get-Date) - $t0).TotalSeconds)s"
}
