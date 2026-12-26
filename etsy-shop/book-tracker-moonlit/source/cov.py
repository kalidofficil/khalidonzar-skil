from PIL import Image
import json,os
os.makedirs('cov',exist_ok=True)
im=Image.open('own/07.jpg').convert('RGB')
k=3000/2212
T=[["Middlemarch","The Strange Case of Dr Jekyll and Mr Hyde","Alice's Adventures in Wonderland","The Secret Garden","Mansfield Park","Anna Karenina","Great Expectations","Northanger Abbey"],["Little Women","The Picture of Dorian Gray","Sense and Sensibility","North and South","Wuthering Heights","The Count of Monte Cristo","Persuasion","Dracula"],["The Adventures of Sherlock Holmes","Emma","Frankenstein","Jane Eyre","Pride and Prejudice","A Christmas Carol","Peter Pan","The Wonderful Wizard of Oz"]]
D={}
def cut(src,x0,y0,x1,y1,t):
    c=src.crop([round(a) for a in (x0+1,y0+1,x1-1,y1-1)]); D[t]=f'cov/{len(D):02d}.png'; c.save(D[t]); return c.size
for r,ys in enumerate([(344,538),(608.5,803),(873.5,1068)]):
    for c in range(8): s=cut(im,(924.8+c*148)*k,ys[0]*k,(924.8+c*148+129.8)*k,ys[1]*k,T[r][c])
print(s)
t=Image.open('own/19.jpg').convert('RGB')
cut(t,476.5*k,234*k,610.5*k,436*k,"Anne of Avonlea")
for i,n in enumerate(["Anne of the Island","The Hound of the Baskervilles","Little Men","The Phantom of the Opera","The Age of Innocence","A Room with a View","The Scarlet Pimpernel","The Three Musketeers","Villette"]):
    x=272+i*68.5; cut(t,x*k,493*k,(x+63)*k,587*k,n)
for i,n in enumerate(["Pride and Prejudice (Illustrated Edition)","The Wind in the Willows","Emma (Clothbound)"]):
    y=834.5+i*67; cut(t,174*k,y*k,216.5*k,(y+63.5)*k,n)
json.dump(D,open('cov.json','w'))
im4=Image.open('own/04.jpg').convert('RGB')
for x,n in ((1326,"The Woman in White"),(1710,"The Time Machine"),(2094,"Anne of Green Gables")): cut(im4,x,551,x+93,690,n)
im18=Image.open('own/18.jpg').convert('RGB')
for y,n in ((839,"A Study in Scarlet"),(917,"The Sign of Four"),(995,"Treasure Island")): cut(im18,211,y,262,y+76,n)
D["Persuasion (Collector's Edition)"]=D["Persuasion"]
json.dump(D,open('cov.json','w'))
