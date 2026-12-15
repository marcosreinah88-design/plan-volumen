import json,sys
import os
base=os.path.dirname(os.path.abspath(__file__))+'/'
t=open(base+'app.html',encoding='utf-8').read()
css=open(base+'app.css',encoding='utf-8').read()
js=open(base+'app.js',encoding='utf-8').read()
diet=open(base+'diet.js',encoding='utf-8').read()
data=json.load(open(base+'data.json',encoding='utf-8'))
js=js.replace('/*DIET*/',diet)
dj=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
out=t.replace('/*CSS*/',css).replace('/*APP*/',js).replace('/*DATA*/',dj)
open(base+'plan-volumen.html','w',encoding='utf-8').write(out)
print(len(out)//1024,'KB')
