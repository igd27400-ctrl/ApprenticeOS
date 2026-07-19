[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $ffmpeg) {
    Write-Host "FFmpeg is not installed."
    Write-Host "Install the free package with:"
    Write-Host "winget install --id Gyan.FFmpeg --exact --accept-source-agreements --accept-package-agreements"
    exit 1
}

$rawScreen = Join-Path $PSScriptRoot "raw-screen.mp4"
$voiceover = Join-Path $PSScriptRoot "voiceover.mp3"
$subtitles = Join-Path $PSScriptRoot "subtitles-en.srt"
$output = Join-Path $PSScriptRoot "apprenticeos-build-week-final.mp4"

$requiredInputs = @($rawScreen, $voiceover, $subtitles)
foreach ($inputFile in $requiredInputs) {
    if (-not (Test-Path -LiteralPath $inputFile -PathType Leaf)) {
        throw "Missing required input: $inputFile"
    }
}

# FFmpeg's subtitles filter expects forward slashes and an escaped Windows drive colon.
$subtitleFilterPath = $subtitles.Replace("\", "/").Replace(":", "\:")
$videoFilter = "scale=1920:1080:force_original_aspect_ratio=decrease," +
    "pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black," +
    "subtitles='$subtitleFilterPath':force_style='FontName=Arial,FontSize=22," +
    "PrimaryColour=&H00FFFFFF,OutlineColour=&H00101010,BorderStyle=1," +
    "Outline=2,Shadow=0,MarginV=42,Alignment=2'"

& $ffmpeg.Source `
    -y `
    -i $rawScreen `
    -i $voiceover `
    -filter_complex "[0:v]$videoFilter[v]" `
    -map "[v]" `
    -map "1:a:0" `
    -c:v libx264 `
    -preset medium `
    -crf 18 `
    -pix_fmt yuv420p `
    -r 30 `
    -c:a aac `
    -b:a 192k `
    -ar 48000 `
    -shortest `
    -movflags +faststart `
    $output

if ($LASTEXITCODE -ne 0) {
    throw "FFmpeg failed with exit code $LASTEXITCODE."
}

Write-Host "Created: $output"
