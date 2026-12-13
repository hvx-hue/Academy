import json,re,sys,pathlib,collections
root=pathlib.Path(__file__).parent
plan={d['day']:d['title'] for d in json.loads((root/'plan.json').read_text())['days']}
FREE={'fill_in_blank','error_correction','case_study','argument_builder','steelman','source_analysis','counterargument'}
MIX=collections.Counter(single_choice=3,multiple_choice=2,fill_in_blank=1,error_correction=2,logic_error=2,case_study=1,argument_builder=2,steelman=1,source_analysis=1,counterargument=1)
bad=0
for n in [int(a) for a in sys.argv[1:]] or range(2,31):
    errs=[]
    try: l=json.loads((root/f'm1-d{n:02}.json').read_text())
    except Exception as e: print(n,'cannot read',e); bad+=1; continue
    def need(c,m):
        if not c: errs.append(m)
    need(l.get('id')==f'm1-d{n:02}' and l.get('day')==n and l.get('module')==1,'id/day/module')
    need(l.get('title')==plan[n],'title differs from plan: '+plan[n])
    need(l.get('status')=='draft','status'); need(70<=l.get('estimated_minutes',0)<=80,'estimated_minutes')
    need(3<=len(l.get('objectives',[]))<=5,'objectives')
    th=[s for s in l.get('sections',[]) if s.get('type')=='theory']
    need(2<=len(th)<=3 and 1400<=sum(len(s['content']) for s in th)<=4500,f"theory {len(th)} {sum(len(s['content']) for s in th)}")
    ex=l.get('exercises',[]); need(len(ex)==16,'16 exercises')
    mins=sum(e.get('estimated_minutes',0) for e in ex); need(52<=mins<=66,f'minutes sum {mins}')
    f=collections.Counter(e.get('format') for e in ex)
    if n in (7,14,21,28):
        need(sum(bool(e.get('options')) for e in ex)>=8,'test day: 8+ with options'); need(all(f[k] for k in ('case_study','argument_builder','steelman','counterargument')),'test day formats')
    else: need(f==MIX,f'format mix {dict(f)}')
    longest=single=0
    for i,e in enumerate(ex,1):
        t=f'e{i:02}: '
        need(e.get('id')==f'm1d{n}-e{i:02}',t+'id')
        for k in ('prompt','explanation','hint','topic'): need(isinstance(e.get(k),str) and e[k].strip(),t+k)
        for k in ('context','common_mistake','rubric'): need(k in e,t+'missing '+k)
        need(e.get('difficulty') in ('easy','medium','hard'),t+'difficulty')
        o=e.get('options'); c=e.get('correct_answer'); fm=e.get('format')
        need(isinstance(o,list),t+'options list')
        if fm in ('single_choice','multiple_choice'): need(o and 3<=len(o)<=5,t+'needs 3-5 options')
        if fm in FREE: need(o==[],t+'options must be []'); need(isinstance(c,str) and c.strip(),t+'sample answer'); need(e.get('rubric'),t+'rubric')
        if o:
            need(len(set(o))==len(o),t+'duplicate options')
            if fm=='multiple_choice': need(isinstance(c,list) and len(c)>=2 and set(c)<=set(o) and len(set(c))==len(c),t+'multi answers')
            else:
                need(c in o,t+'answer not in options')
                if c in o: single+=1; longest+=all(len(c)>len(x) for x in o if x!=c)
        elif fm=='logic_error': need(isinstance(c,str) and c.strip() and e.get('rubric'),t+'free logic_error needs sample and rubric')
        need(not re.search(r'(перв|втор|трет|четв[её]рт|последн)\w* вариант|вариант\w* [АБВГABCD]\b',json.dumps(e,ensure_ascii=False),re.I),t+'refers to option position')
    need(single==0 or longest/single<=0.4,f'correct option is longest in {longest}/{single}')
    need(5<=len(l.get('summary',{}).get('key_points',[]))<=7,'key_points')
    ff=l.get('fun_facts',[]); need(3<=len(ff)<=4,'fun_facts')
    for x in ff: need(all(x.get(k) for k in ('title','text','topic','connection_to_lesson','source')) and 'http' in x.get('source',''),'fun fact fields/source')
    if errs: bad+=1; print(f'day {n}:',*errs,sep='\n  ')
print('files with errors:',bad); sys.exit(bool(bad))
