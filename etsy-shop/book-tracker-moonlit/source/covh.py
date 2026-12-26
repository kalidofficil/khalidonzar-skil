import json,glob,html
from PIL import Image
T,B,X='top','bot','box'
A={"A Study in Scarlet":('085832',T,"Arthur Conan Doyle"),"The Sign of Four":('085946',B,"Arthur Conan Doyle"),"Treasure Island":('090026',X,"Robert Louis Stevenson"),
"The Wonderful Wizard of Oz":('090102',T,"L. Frank Baum"),"Peter Pan":('090149',B,"J. M. Barrie"),"A Christmas Carol":('090219',X,"Charles Dickens"),
"Pride and Prejudice":('090252',T,"Jane Austen"),"Jane Eyre":('090353',B,"Charlotte Brontë"),"Frankenstein":('090426',X,"Mary Shelley"),
"Emma":('090617',T,"Jane Austen"),"The Adventures of Sherlock Holmes":('090702',B,"Arthur Conan Doyle"),"Dracula":('090753',X,"Bram Stoker"),
"Persuasion":('090825',T,"Jane Austen"),"Moby-Dick":('090908',B,"Herman Melville"),"The Count of Monte Cristo":('091004',X,"Alexandre Dumas"),
"Wuthering Heights":('091045',T,"Emily Brontë"),"North and South":('091127',B,"Elizabeth Gaskell"),"Sense and Sensibility":('091145',X,"Jane Austen"),
"The Picture of Dorian Gray":(('085511',0,0),T,"Oscar Wilde"),"Little Women":('091233',B,"Louisa May Alcott"),"Northanger Abbey":('091250',X,"Jane Austen"),
"Great Expectations":(('085511',1,0),T,"Charles Dickens"),"Anna Karenina":('091320',B,"Leo Tolstoy"),"Mansfield Park":('091434',X,"Jane Austen"),
"The Secret Garden":('091421',T,"Frances Hodgson Burnett"),"Alice's Adventures in Wonderland":(('085511',2,1),B,"Lewis Carroll"),"The Strange Case of Dr Jekyll and Mr Hyde":(('085511',2,2),X,"Robert Louis Stevenson"),
"Middlemarch":('091510',T,"George Eliot"),"Les Misérables":(('085616',0,1),X,"Victor Hugo"),"The Woman in White":('091553',X,"Wilkie Collins"),
"The Time Machine":('091627',T,"H. G. Wells"),"Anne of Green Gables":('091644',B,"L. M. Montgomery"),"Anne of Avonlea":('091715',X,"L. M. Montgomery"),
"Anne of the Island":('091737',T,"L. M. Montgomery"),"The Hound of the Baskervilles":(('085616',2,1),B,"Arthur Conan Doyle"),"Little Men":('091809',X,"Louisa May Alcott"),
"The Phantom of the Opera":(('085725',0,0),T,"Gaston Leroux"),"The Age of Innocence":('091831',B,"Edith Wharton"),"A Room with a View":(('085725',0,2),X,"E. M. Forster"),
"The Scarlet Pimpernel":('091854',T,"Baroness Orczy"),"The Three Musketeers":('091940',B,"Alexandre Dumas"),"Villette":(('085725',1,2),X,"Charlotte Brontë"),
"Pride and Prejudice (Illustrated Edition)":(('085725',2,1),T,"Jane Austen"),"The Wind in the Willows":('092006',B,"Kenneth Grahame"),"Emma (Clothbound)":(('085725',2,2),X,"Jane Austen")}
C={'085511':([428,986,1544],[34,604,1174],364,545),'085616':([592,988,1383],[41,606,1171],361,541),'085725':([558,985,1411],[45,602,1168],366,540)}
D={};page=[]
for i,(t,(src,sty,au)) in enumerate(A.items()):
    if isinstance(src,tuple):
        n,r,c=src; xs,ys,w,h=C[n]; im=Image.open(glob.glob(f'hf/20261221_{n}*')[0]).convert('RGB').crop((xs[c]+8,ys[r]+8,xs[c]+w-8,ys[r]+h-8))
    else: im=Image.open(glob.glob(f'hf/20261221_{src}*')[0]).convert('RGB'); m=int(im.width*.02); im=im.crop((m,m,im.width-m,im.height-m))
    im=im.resize((800,1200),Image.LANCZOS); im.save(f'covh/a{i:02d}.jpg',quality=95)
    s={"The Strange Case of Dr Jekyll and Mr Hyde":"Dr Jekyll and Mr Hyde","Emma (Clothbound)":"Emma","Pride and Prejudice (Illustrated Edition)":"Pride and Prejudice"}.get(t,t)
    D[t]=f'covh/{i:02d}.png'
    fs=104 if len(s)<11 else 88 if len(s)<20 else 80
    if s=='Pride and Prejudice': fs=78
    page.append(f'<div class="c {sty}" id=c{i:02d} style="background-image:url(covh/a{i:02d}.jpg)"><div class=g></div><div class=t><b style="font-size:{fs}px">{html.escape(s)}</b><i>✦ ✦ ✦</i><em>{au}</em></div></div>')
D["Persuasion (Collector's Edition)"]=D["Persuasion"]
json.dump(D,open('covh.json','w'))
open('covh.html','w').write('''<meta charset=utf8><link rel=stylesheet href="slides/base.css"><style>body{width:auto;height:auto;overflow:auto;background:#000}.c{width:800px;height:1200px;position:relative;background-size:cover;overflow:hidden}
.g{position:absolute;inset:0;background:rgba(18,18,40,.10)}.top .g{background:linear-gradient(180deg,rgba(20,18,45,.78),rgba(20,18,45,.42) 26%,rgba(20,18,45,0) 46%)}.bot .g{background:linear-gradient(0deg,rgba(18,16,42,.88),rgba(18,16,42,.5) 28%,rgba(18,16,42,0) 50%)}
.t{position:absolute;left:44px;right:44px;text-align:center;color:#FFF9EF;font-family:CG;text-shadow:0 3px 16px rgba(10,8,30,.75)}.t b{display:block;font-weight:700;line-height:1;text-wrap:balance}.t i{display:block;font:400 22px/1 Inter;margin:22px 0 18px;letter-spacing:10px;opacity:.85}.t em{font-weight:600;font-size:46px;line-height:1}
.top .t{top:62px}.bot .t{bottom:58px}.box .t{top:50%;transform:translateY(-62%);left:56px;right:56px;background:#FBF5EE;color:#1b2140;text-shadow:none;padding:50px 30px 46px;outline:3px solid #cdbfb0;outline-offset:-14px}.box i{color:#8f86b8}</style>'''+''.join(page))
