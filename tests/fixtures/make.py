#!/usr/bin/env python3
"""Builds the import fixtures: buyers.xlsx (title row, shared strings, rich text, inline string, entities) and investors.csv (; and French headers)."""
import zipfile, os
d = os.path.dirname(os.path.abspath(__file__))
ss = ['Buyer list – Project Falcon','Name','Company','Email','Status','Ticket','Amira Haddad','Gulf Capital','amira@gulfcap.example','NDA signed','Omar Nasser','Nasser Holdings','IOI received','Karim Taleb','Passed','Léa Martin & Co','Teaser sent','Unknown thing','Zed Nobody']
esc = lambda x: x.replace('&','&amp;').replace('<','&lt;')
sst = '<?xml version="1.0"?><sst xmlns="x">' + ''.join('<si><r><t>amira@</t></r><r><t>gulfcap.example</t></r><rPh><t>X</t></rPh></si>' if i == 8 else '<si><t>%s</t></si>' % esc(x) for i, x in enumerate(ss)) + '</sst>'
s = lambda r, i: '<c r="%s" t="s"><v>%d</v></c>' % (r, i)
rows = ['<row r="1">'+s('A1',0)+'</row>',
 '<row r="3">'+s('A3',1)+s('B3',2)+s('C3',3)+s('D3',4)+s('E3',5)+'</row>',
 '<row r="4">'+s('A4',6)+s('B4',7)+s('C4',8)+s('D4',9)+'<c r="E4" t="str"><v>2.5m</v></c></row>',
 '<row r="5">'+s('A5',10)+s('B5',11)+s('D5',12)+'<c r="E5"><v>4000000</v></c></row>',
 '<row r="6">'+s('A6',13)+s('D6',14)+'</row>',
 '<row r="7"><c r="A7" t="inlineStr"><is><t>Léa Martin</t></is></c>'+s('B7',15)+s('D7',16)+'</row>',
 '<row r="8">'+s('A8',18)+s('D8',17)+'<c r="E8"/></row>']
z = zipfile.ZipFile(os.path.join(d,'buyers.xlsx'),'w',zipfile.ZIP_DEFLATED)
z.writestr('[Content_Types].xml','<Types/>'); z.writestr('xl/workbook.xml','<workbook/>')
z.writestr('xl/sharedStrings.xml',sst); z.writestr('xl/worksheets/sheet1.xml','<?xml version="1.0"?><worksheet xmlns="x"><sheetData>'+''.join(rows)+'</sheetData></worksheet>'); z.close()
open(os.path.join(d,'investors.csv'),'w',encoding='utf-8').write('Full name;E-mail;Statut;Montant\nAmira Haddad;amira@gulfcap.example;Data room;3 000 000\nNadia Saleh;nadia@x.example;NDA envoyé;1,5 M\n')
