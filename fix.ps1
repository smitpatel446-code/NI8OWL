$content = Get-Content -Path 'index.html' -Raw
$content = $content -replace 'src="data:image/[^;]+;base64,[^"]+"', 'src="Black and Gold Vintage Luxury Hotel Logo (2).png"'
Set-Content -Path 'index.html' -Value $content
