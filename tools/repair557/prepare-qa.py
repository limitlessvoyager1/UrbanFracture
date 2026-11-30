from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair556/proof.cjs').read_text(encoding='utf8').replace('reports556/reviewed','reports557/reviewed').replace("'hook','marcusCombo'","'kick','hook','marcusCombo'").replace(".startsWith('assets/repair539/')",".match(/^assets\\/repair(?:539|557)\\//)").replace('PASS556','PASS557').replace("out+'/result.json'","out+'/marcus-result.json'")
(R/'tools/repair557/marcus-proof.cjs').write_text(s,encoding='utf8',newline='\n')
s=(R/'tools/repair554/home-render.cjs').read_text(encoding='utf8').replace('reports554/home','reports557/home').replace('PASS554','PASS557')
(R/'tools/repair557/home-render.cjs').write_text(s,encoding='utf8',newline='\n')
s=(R/'tests/repair556-native.cjs').read_text(encoding='utf8').replace("['hook','oneTwo'","['kick','hook','oneTwo'").replace("['marcusWalk','marcusPunch']","['marcusWalk','marcusPunch','marcusKick557']").replace('load(556)','load(557)')
(R/'tests/repair557-native.cjs').write_text(s,encoding='utf8',newline='\n')
