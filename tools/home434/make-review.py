from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'dist/downtown360.html').read_text(encoding='utf-8')
script=(R/'tools/home434/browser-harness.js').read_text(encoding='utf-8')
assert '</body>' in s
(R/'dist/home434-review.html').write_text(s.replace('</body>','<script>'+script+'</script></body>'),encoding='utf-8')
