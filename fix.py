import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace base64 images with the local file
new_content = re.sub(
    r'src="data:image/[^;]+;base64,[^"]+"',
    r'src="Black and Gold Vintage Luxury Hotel Logo (2).png"',
    content
)

# Add the missing script tags before <script src="script.js"></script>
script_tags = """<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js"></script>
  <script src="script.js"></script>"""

new_content = new_content.replace('<script src="script.js"></script>', script_tags)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Done")
