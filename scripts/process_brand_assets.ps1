# process_brand_assets.ps1
Add-Type -AssemblyName System.Drawing

$srcDir = "C:\Users\ayush\.gemini\antigravity\brain\3a8ec637-1895-4e80-bed8-dee0896d402b\.user_uploaded"
$dstBrand = "frontend\public\brand\logos"
$dstPublic = "frontend\public"
$dstIcons = "frontend\public\icons"

if (!(Test-Path $dstBrand)) { New-Item -ItemType Directory -Path $dstBrand -Force }
if (!(Test-Path $dstIcons)) { New-Item -ItemType Directory -Path $dstIcons -Force }

# Asset paths
$asset1 = Join-Path $srcDir "media_1795535792429_07eb9223.png" # Asset 1: Primary Dark Horizontal
$asset2 = Join-Path $srcDir "media_1795535792480_ffaf0c54.png" # Asset 2: Light Horizontal
$asset3 = Join-Path $srcDir "media_1795535792448_a8493e3e.jpg" # Asset 3: Compact Emblem
$asset4 = Join-Path $srcDir "media_1795535792456_8ceec023.jpg" # Asset 4: Favicon / App Icon

Write-Output "Processing Asset 1 (Primary Dark Horizontal)..."
Copy-Item $asset1 (Join-Path $dstBrand "heritagesmart-primary-dark.png") -Force
Copy-Item $asset1 (Join-Path $dstBrand "logo-horizontal-dark.png") -Force
Copy-Item $asset1 (Join-Path $dstBrand "logo-primary-dark.png") -Force

Write-Output "Processing Asset 2 (Light Horizontal)..."
Copy-Item $asset2 (Join-Path $dstBrand "heritagesmart-primary-light.png") -Force
Copy-Item $asset2 (Join-Path $dstBrand "logo-horizontal-light.png") -Force
Copy-Item $asset2 (Join-Path $dstBrand "logo-primary-light.png") -Force

Write-Output "Processing Asset 3 (Compact Emblem)..."
Copy-Item $asset3 (Join-Path $dstBrand "heritagesmart-emblem.jpg") -Force
# Convert Asset 3 to PNG
$img3 = [System.Drawing.Image]::FromFile($asset3)
$img3.Save((Join-Path $dstBrand "heritagesmart-emblem.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$img3.Save((Join-Path $dstBrand "logo-emblem.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$img3.Dispose()

Write-Output "Processing Asset 4 (Favicon / App Icon)..."
Copy-Item $asset4 (Join-Path $dstBrand "heritagesmart-app-icon.jpg") -Force
$img4 = [System.Drawing.Image]::FromFile($asset4)
$img4.Save((Join-Path $dstBrand "heritagesmart-app-icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$img4.Save((Join-Path $dstBrand "logo-icon-dark.png"), [System.Drawing.Imaging.ImageFormat]::Png)

# Function to resize and save image with high quality
function Save-ResizedImage($sourceImg, $targetPath, $targetWidth, $targetHeight, $format) {
    $bmp = New-Object System.Drawing.Bitmap $targetWidth, $targetHeight
    $graphics = [System.Drawing.Graphics]::FromImage($bmp)
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $graphics.DrawImage($sourceImg, 0, 0, $targetWidth, $targetHeight)
    $graphics.Dispose()

    $bmp.Save($targetPath, $format)
    $bmp.Dispose()
}

Write-Output "Generating Favicons and PWA Icons from Asset 4..."
Save-ResizedImage $img4 (Join-Path $dstPublic "favicon-16x16.png") 16 16 ([System.Drawing.Imaging.ImageFormat]::Png)
Save-ResizedImage $img4 (Join-Path $dstPublic "favicon-32x32.png") 32 32 ([System.Drawing.Imaging.ImageFormat]::Png)
Save-ResizedImage $img4 (Join-Path $dstPublic "favicon-48x48.png") 48 48 ([System.Drawing.Imaging.ImageFormat]::Png)
Save-ResizedImage $img4 (Join-Path $dstPublic "apple-touch-icon.png") 180 180 ([System.Drawing.Imaging.ImageFormat]::Png)
Save-ResizedImage $img4 (Join-Path $dstIcons "icon-192.png") 192 192 ([System.Drawing.Imaging.ImageFormat]::Png)
Save-ResizedImage $img4 (Join-Path $dstIcons "icon-512.png") 512 512 ([System.Drawing.Imaging.ImageFormat]::Png)

# Create a valid multi-res or 32x32 favicon.ico
# Using 32x32 bmp converted to Icon
$bmp32 = New-Object System.Drawing.Bitmap 32, 32
$g32 = [System.Drawing.Graphics]::FromImage($bmp32)
$g32.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g32.DrawImage($img4, 0, 0, 32, 32)
$g32.Dispose()

$hIcon = $bmp32.GetHicon()
$icon = [System.Drawing.Icon]::FromHandle($hIcon)
$fs = New-Object System.IO.FileStream ((Join-Path $dstPublic "favicon.ico")), ([System.IO.FileMode]::Create)
$icon.Save($fs)
$fs.Close()
$icon.Dispose()
$bmp32.Dispose()

$img4.Dispose()
Write-Output "Brand assets and favicon setup successfully completed!"
