<#
.SYNOPSIS
    Procesa los videos originales en video/originales/ y genera poster.webp,
    preview.mp4 (5 s, mudo, 540x960) y full.mp4 (720x1280 con audio) en
    video/audiovisual/<categoria>/.
.EXAMPLE
    .\scripts\procesar-videos.ps1
#>

$ErrorActionPreference = 'Stop'

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Error "No se encontro 'ffmpeg' en PATH. Instalalo con: winget install Gyan.FFmpeg"
    exit 1
}

$categorias = @('reels', 'gastronomia', 'hoteleria', 'eventos', 'drone', 'producto', 'mixologia', 'inmobiliaria')
$origen = Join-Path $PSScriptRoot '..\video\originales'
$destinoBase = Join-Path $PSScriptRoot '..\video\audiovisual'
$procesados = 0

foreach ($cat in $categorias) {
    $entrada = Get-ChildItem -Path $origen -File -ErrorAction SilentlyContinue |
        Where-Object { $_.BaseName.ToLower() -eq $cat -and $_.Extension.ToLower() -in '.mp4', '.mov', '.mkv', '.webm' } |
        Select-Object -First 1

    if (-not $entrada) { continue }

    $dest = Join-Path $destinoBase $cat
    New-Item -ItemType Directory -Force -Path $dest | Out-Null

    $poster  = Join-Path $dest 'poster.webp'
    $preview = Join-Path $dest 'preview.mp4'
    $full    = Join-Path $dest 'full.mp4'

    Write-Host "==> Procesando [$cat] desde $($entrada.Name)..." -ForegroundColor Cyan

    # 1) Portada WebP (720x1280, recorte centrado 9:16, fotograma en 00:00:01)
    & ffmpeg -y -loglevel warning -ss 00:00:01 -i $entrada.FullName -frames:v 1 `
        -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280" `
        -c:v libwebp -quality 82 $poster

    # 2) Preview corto (5 s, sin audio, 540x960, 24 fps, faststart)
    & ffmpeg -y -loglevel warning -i $entrada.FullName -t 5 -an `
        -vf "scale=540:960:force_original_aspect_ratio=increase,crop=540:960,fps=24" `
        -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart $preview

    # 3) Video completo para modal (720x1280, audio AAC 128k, faststart)
    & ffmpeg -y -loglevel warning -i $entrada.FullName `
        -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280" `
        -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 24 -preset medium `
        -c:a aac -b:a 128k -movflags +faststart $full

    $procesados++
    Write-Host ("    OK -> poster: {0:N0} KB | preview: {1:N0} KB | full: {2:N1} MB" -f `
        ((Get-Item $poster).Length / 1KB), ((Get-Item $preview).Length / 1KB), ((Get-Item $full).Length / 1MB)) -ForegroundColor Green
}

if ($procesados -eq 0) {
    Write-Host "No se encontraron videos en video/originales/. Nombra cada archivo como su categoria (ej. reels.mp4, hoteleria.mov)." -ForegroundColor Yellow
} else {
    Write-Host "`nListo: $procesados categoria(s) procesada(s)." -ForegroundColor Green
}
