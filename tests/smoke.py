"""PDF Master to‘liq sinovi.  pip install playwright pillow; playwright install chromium; python tests/smoke.py
Poppler (pdfinfo, pdftotext) kerak. LIBS=<node_modules> berilsa, kutubxonalar CDN o‘rniga o‘sha yerdan olinadi."""
import os,re,io,json,base64,zipfile,subprocess,tempfile,pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent/'public'; N=os.environ.get('LIBS'); os.chdir(tempfile.mkdtemp())
JS='application/javascript'; fails=[]; errs=[]
def check(name,cond,info=''):
    if not cond: fails.append(f'{name} {info}')
def route(r):
    u=r.request.url
    if u.startswith('http://app/'):
        p=ROOT/u[11:].split('?')[0].split('#')[0]
        return r.fulfill(path=p) if p.is_file() else r.fulfill(status=404,body='')
    if 'fonts.g' in u: return r.fulfill(body='',content_type='text/css')
    if not N: return r.continue_()
    m=re.search(r'npm/((?:@[^/]+/)?[^@/]+)@[^/]+/(.*)',u)
    if m: return r.fulfill(path=f'{N}/{m[1]}/{m[2]}',content_type=JS)
    if 'sheetjs' in u: return r.fulfill(path=f'{N}/xlsx/dist/xlsx.full.min.js',content_type=JS)
    r.abort()
sh=lambda *a: subprocess.run(a,capture_output=True,text=True).stdout
pages_of=lambda f: int(re.search(r'Pages:\s+(\d+)',sh('pdfinfo',f) or 'Pages: 0')[1])
text_of=lambda f: sh('pdftotext',f,'-')
for n,fmt in [('a.png','PNG'),('a.jpg','JPEG'),('a.webp','WEBP')]: Image.new('RGB',(300,200),'#6d45e8').save(n,fmt)
Image.effect_noise((1800,2400),90).convert('RGB').save('big.pdf',quality=100)
W='http://schemas.openxmlformats.org/'
with zipfile.ZipFile('a.docx','w') as z:
    z.writestr('[Content_Types].xml',f'<Types xmlns="{W}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
    z.writestr('_rels/.rels',f'<Relationships xmlns="{W}package/2006/relationships"><Relationship Id="r1" Type="{W}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
    z.writestr('word/document.xml',f'<w:document xmlns:w="{W}wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Salom Привет</w:t></w:r></w:p></w:body></w:document>')
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(); c.route('**/*',route); g=c.new_page(); g.set_default_timeout(15000)
    g.on('pageerror',lambda e:errs.append(f'{g.url}: {e}'))
    g.on('console',lambda m:m.type=='error' and errs.append(f'{g.url}: {m.text[:120]}'))
    g.on('dialog',lambda d:d.accept())
    go=lambda n:(g.goto(f'http://app/{n}.html'),g.wait_for_selector('#main section, #main .hero'))
    # fixtures
    go('merge'); g.evaluate("Promise.all([ensure(LIB.lib),ensure(LIB.xlsx)])")
    d=g.evaluate("""async()=>{const d=await PDFLib.PDFDocument.create();for(let i=1;i<=3;i++){const p=d.addPage([400,500]);p.drawText('Page'+i,{x:40,y:400});p.drawText('Value'+i,{x:200,y:400});}
    const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([['a','b'],[1,2]]),'S');
    return [await d.saveAsBase64(),XLSX.write(w,{type:'base64',bookType:'xlsx'}),XLSX.write(w,{type:'base64',bookType:'biff8'})]}""")
    for n,x in zip(['a.pdf','a.xlsx','a.xls'],d): open(n,'wb').write(base64.b64decode(x))
    def run(tool,files,pre=None):
        go(tool); g.set_input_files('#pick',files); g.wait_for_selector('.file'); g.wait_for_timeout(300)
        if pre: pre()
        g.click('[data-act=run]'); g.wait_for_function("S.out||(!S.busy&&S.msg&&!S.ok)")
        if not g.evaluate('!!S.out'): return g.inner_text('#msg')
        with g.expect_download() as dl: g.click('a[download]')
        name='out-'+dl.value.suggested_filename; dl.value.save_as(name); return name
    def pdf(tool,files,n,pre=None,has=None):
        f=run(tool,files,pre); check(tool,f.endswith('.pdf') and pages_of(f)==n,f)
        if has and f.endswith('.pdf'): check(tool+' text',has in text_of(f),text_of(f)[:80])
        return f
    fill=lambda k,v:(lambda:g.fill(f'[data-o={k}]',v))
    pdf('merge',['a.pdf','a.pdf'],6,has='Page3'); pdf('split','a.pdf',2,fill('range','2-3'),'Page2')
    pdf('compress','big.pdf',1,lambda:g.select_option('[data-o=level]','strong'))
    pdf('image-to-pdf',['a.png','a.jpg','a.webp'],3); pdf('word-to-pdf','a.docx',1)
    pdf('excel-to-pdf','a.xlsx',1); pdf('excel-to-pdf','a.xls',1)
    f=run('pdf-to-word','a.pdf'); check('pdf-to-word',f.endswith('docx') and b'Value2' in zipfile.ZipFile(f).read('word/document.xml'),f)
    f=run('pdf-to-excel','a.pdf'); check('pdf-to-excel',f.endswith('xlsx') and len([x for x in zipfile.ZipFile(f).namelist() if 'worksheets/sheet' in x])==3,f)
    for e,fm in [('jpg','JPEG'),('png','PNG')]:
        f=run('pdf-to-'+e,'a.pdf'); z=zipfile.ZipFile(f) if f.endswith('zip') else None
        check('pdf-to-'+e,z and len(z.namelist())==3 and Image.open(io.BytesIO(z.read('page-1.'+e))).format==fm,f)
    pdf('organize','a.pdf',2,lambda:(g.wait_for_selector('.thumbs img'),g.click('[data-act=remove]>>nth=0')),'Page2')
    f=pdf('rotate','a.pdf',3); check('rotate angle',re.search(r'Page rot:\s+90',sh('pdfinfo',f)))
    pdf('add-text','a.pdf',3,fill('text','Salom'))
    def draw():
        g.locator('#pad').scroll_into_view_if_needed(); r=g.locator('#pad').bounding_box()
        g.mouse.move(r['x']+20,r['y']+20); g.mouse.down(); g.mouse.move(r['x']+150,r['y']+60); g.mouse.up()
    f=pdf('sign','a.pdf',3,draw); check('sign image','image' in sh('pdfimages','-list',f))
    pdf('watermark','a.pdf',3); pdf('page-numbers','a.pdf',3)
    f=pdf('metadata','a.pdf',3,fill('Title','Hisobot')); check('metadata value','Hisobot' in sh('pdfinfo',f))
    lock=run('protect','a.pdf',fill('pass','abc')); check('protect','Incorrect password' in subprocess.run(['pdfinfo',lock],capture_output=True,text=True).stderr,lock)
    def unlock(pw): return lambda:(g.select_option('[data-o=mode]','unlock'),g.fill('[data-o=pass]',pw))
    check('wrong password',not run('protect',lock,unlock('zzz')).endswith('.pdf'))
    pdf('protect',lock,3,unlock('abc'),'Page1')
    check('bad range',not run('split','a.pdf',fill('range','9')).endswith('.pdf'))
    print('tools done',len(fails),flush=True)
    # sahifalar: 3 til, 320..1920px, ikki mavzu, havolalar
    names=sorted(x.stem for x in ROOT.glob('*.html')); links=set(); words=set()
    for li,lang in enumerate(['uz','en','ru']):
        for width,theme in [(320,'dark'),(768,'light'),(1366,'dark'),(1920,'light')]:
            g.set_viewport_size({'width':width,'height':800}); go('about')
            g.evaluate(f"localStorage.setItem('pm_lang','{li}');localStorage.setItem('pm_theme','\"{theme}\"')")
            for n in names:
                go(n)
                s=g.evaluate("[document.documentElement.scrollWidth,document.documentElement.lang,document.documentElement.dataset.theme]")
                check('overflow',s[0]<=width,f'{n} {lang} {width}: {s[0]}'); check('lang/theme persist',s[1:]==[lang,theme],n)
                if width>1200: check('header one row',g.evaluate("document.querySelector('#header').offsetHeight")<=80,f'{n} {lang} {width}')
                links.update(g.eval_on_selector_all('a[href$=".html"]','a=>a.map(x=>x.getAttribute("href"))'))
                if li==2 and width==1366: words.update(re.findall(r"[A-Za-z][A-Za-z‘’']{2,}",g.inner_text('body')))
    bad=[x for x in links if '//' not in x and not (ROOT/x).is_file()]; check('broken links',not bad,bad)
    print('pages done',len(names),'latin words in RU:',sorted(words),flush=True)
    # formalar va boshqa interaktivlar
    g.evaluate("localStorage.clear()"); g.set_viewport_size({'width':1366,'height':800})
    go('profile'); g.fill('[name=name]','Ali'); g.click('#edit button.primary'); check('profile',g.locator('h3',has_text='Ali').count()==1)
    go('index'); check('no auth links',g.locator('a[href="login.html"],a[href="register.html"]').count()==0)
    run('rotate','a.pdf'); go('downloads'); g.check('#all')
    with g.expect_download() as dl: g.click('[data-adv=many]')
    with g.expect_download() as dl: g.click('[data-adv=zip]')
    go('history'); g.click('[data-acc=again]'); g.wait_for_url('**/rotate.html'); g.wait_for_selector('.file')
    go('index'); g.set_input_files('#pick','a.pdf'); g.wait_for_url('**/split.html'); g.wait_for_selector('.file')
    go('merge'); h=g.evaluate_handle("()=>{const d=new DataTransfer();d.items.add(new File(['%PDF'],'x.pdf'));return d}"); g.dispatch_event('.drop','drop',{'dataTransfer':h}); g.wait_for_selector('.file'); check('drag drop',g.locator('.file').count()==1)
    go('dashboard'); g.click('[data-adv=mini]'); check('sidebar',g.evaluate("document.body.classList.contains('mini')"))
    go('settings'); g.click('[data-acc=delete]'); g.wait_for_url('**/index.html'); check('delete data',g.evaluate("!localStorage.getItem('pm_user')"))
    b.close()
print('FAILS',fails[:15]); print('CONSOLE ERRORS',len(errs),list(dict.fromkeys(errs))[:8])
