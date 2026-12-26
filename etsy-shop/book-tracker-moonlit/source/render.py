import uno,sys,json,os,time,subprocess
from com.sun.star.beans import PropertyValue
from com.sun.star.table import CellRangeAddress
def P(n,v): p=PropertyValue(); p.Name=n; p.Value=v; return p
class R:
    def __init__(s,path,port=2002):
        s.proc=subprocess.Popen(['soffice','--headless','--norestore',f'--accept=socket,host=localhost,port={port};urp;'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        ctx=uno.getComponentContext(); res=ctx.ServiceManager.createInstanceWithContext('com.sun.star.bridge.UnoUrlResolver',ctx)
        for _ in range(60):
            try: c=res.resolve(f'uno:socket,host=localhost,port={port};urp;StarOffice.ComponentContext'); break
            except Exception: time.sleep(.5)
        s.desk=c.ServiceManager.createInstanceWithContext('com.sun.star.frame.Desktop',c)
        s.doc=s.desk.loadComponentFromURL('file://'+os.path.abspath(path),'_blank',0,(P('Hidden',True),))
        s.styles=s.doc.StyleFamilies.getByName('PageStyles')
    def cell(s,sh,a): return s.doc.Sheets.getByName(sh).getCellRangeByName(a)
    def set(s,sh,a,v):
        c=s.cell(sh,a)
        if isinstance(v,(int,float)): c.Value=v
        elif v.startswith('='): c.Formula=v
        else: c.String=v
    def shot(s,sh,rng,out,calc=True):
        if calc: s.doc.calculateAll()
        for n in s.doc.Sheets.ElementNames: s.doc.Sheets.getByName(n).setPrintAreas(())
        w=s.doc.Sheets.getByName(sh); r=w.getCellRangeByName(rng)
        ps=s.styles.getByName(w.PageStyle)
        for k in ('HeaderIsOn','FooterIsOn'): setattr(ps,k,False)
        for k in ('LeftMargin','RightMargin','TopMargin','BottomMargin'): setattr(ps,k,0)
        ps.CenterHorizontally=False; ps.CenterVertically=False; ps.PrintGrid=False
        ps.IsLandscape=r.Size.Width>r.Size.Height
        sz=ps.Size; sz.Width=r.Size.Width+40; sz.Height=r.Size.Height+40; ps.Size=sz
        ps.PageScale=100; ps.ScaleToPages=0
        w.setPrintAreas((r.RangeAddress,))
        s.doc.storeToURL('file://'+os.path.abspath(out+'.pdf'),(P('FilterName','calc_pdf_Export'),))
        cov=[]; ra=r.RangeAddress
        for y in range(ra.StartRow,ra.EndRow+1):
            for x in range(ra.StartColumn,ra.EndColumn+1):
                c=w.getCellByPosition(x,y)
                if 'IMAGE(' in c.Formula.upper() and c.String:
                    cur=w.createCursorByRange(c); cur.collapseToMergedArea()
                    cov.append([c.String,c.Position.X-r.Position.X,c.Position.Y-r.Position.Y,cur.Size.Width,cur.Size.Height])
        json.dump({'w':r.Size.Width+40,'h':r.Size.Height+40,'covers':cov},open(out+'.json','w'))
    def close(s):
        try: s.doc.close(True); s.desk.terminate()
        except Exception: pass
def style_charts(r):
    from com.sun.star.drawing.LineStyle import NONE
    for sh in ('Dashboard','Year in Books'):
        cs=r.doc.Sheets.getByName(sh).Charts
        for i in range(cs.Count):
            d=cs.getByIndex(i).EmbeddedObject
            try: d.Area.LineStyle=NONE
            except Exception as e: print(e)
            g=d.Diagram
            for a in ('YMainGrid',):
                try: x=getattr(g,a); x.LineColor=0x2A3360
                except Exception: pass
            for a in ('XAxis','YAxis'):
                try: getattr(g,a).LineColor=0x3A4478
                except Exception: pass
            try: g.DataCaption=1
            except Exception: pass
            try:
              ct=d.getFirstDiagram().getCoordinateSystems()[0].getChartTypes()[0]
              if 'Column' in ct.getChartType() or 'Bar' in ct.getChartType():
                for s in ct.getDataSeries(): s.setPropertyValue('CharColor',0xF3ECFF)
              for s in d.getFirstDiagram().getCoordinateSystems()[0].getChartTypes()[0].getDataSeries(): s.setPropertyValue('LabelPlacement',s.getPropertyValue('LabelPlacement'))
            except Exception: pass
def fix_series(r):
    w=r.doc.Sheets.getByName('Series')
    for y in range(4,14):
        for x in range(0,19):
            c=w.getCellByPosition(x,y)
            f=c.Formula
            if 'maxifs' in f.lower() or 'minifs' in f.lower():
                f=f.replace('maxifs','MAXIFS').replace('minifs','MINIFS')
                if f.startswith('{'): w.getCellRangeByPosition(x,y,x,y).setArrayFormula(f[1:-1])
                else: c.Formula=f
