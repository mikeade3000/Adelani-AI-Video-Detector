#!/usr/bin/env python3
"""Extract the course specifications from the curriculum (pandoc plain-text export)
into js/content/courses.js. Institution names are removed (anonymised).
Usage: pandoc curriculum.docx -t plain --wrap=none -o cur.txt
       python3 tools/parse_curriculum.py cur.txt"""
import re, sys, json, os

src = open(sys.argv[1], encoding='utf-8').read().split('\n')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'js', 'content', 'courses.js')

def anon(t):
    t = t.replace("KIU's competence-based framework", "the programme's competence-based framework")
    t = re.sub(r"Kampala International University(?:'s)?", 'the institution', t)
    t = re.sub(r"\bKIU's\b", "the institution's", t)
    t = re.sub(r'\bKIU\b', 'the institution', t)
    return t.strip()

# matrix hours
hours = {}
for l in src:
    m = re.match(r'\s+([A-Z]{3} 5\d{4})\s+(.+?)\s{2,}(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*$', l)
    if m:
        hours[m.group(1)] = dict(zip(['DH', 'SH', 'AH', 'OH', 'NH', 'CU'], map(int, m.groups()[2:])))

starts = [i for i, l in enumerate(src) if re.match(r'^[A-Z]{3} 5\d{4}: ', l)]
end_all = next(i for i, l in enumerate(src) if l.startswith('18. Research and Innovation'))
courses = []
for k, s in enumerate(starts):
    e = starts[k + 1] if k + 1 < len(starts) else end_all
    block = [l for l in src[s:e]]
    code = block[0].split(':')[0]
    c = {'code': code, 'title': None, 'year': int(code[5]), 'semester': int(code[6]), 'hours': hours.get(code, {}),
         'description': [], 'abilities': [], 'competences': [], 'outcomes': [], 'topics': [], 'resources': '',
         'delivery': [], 'formative': [], 'summative': [], 'readings': []}
    sec = None
    for l in block[1:]:
        st = l.strip()
        if not st:
            continue
        if st.startswith('Course Name:'): c['title'] = st.split(':', 1)[1].strip(); continue
        heads = {'Course Description': 'desc', 'Course Competences': 'comp', 'Course Learning Outcomes': 'out',
                 'Detailed Course Content': 'topics', 'Learning and Teaching Resources': 'res',
                 'Modes/Strategies of Delivery': 'deliv', 'Modes/Strategies of Assessment': 'assess',
                 'Reading List/References': 'read', 'Course Name, Code and Duration': 'meta'}
        if st in heads: sec = heads[st]; continue
        if sec == 'desc':
            m = re.match(r'^[a-z]\) (.+)', st)
            if m: c['abilities'].append(anon(m.group(1)))
            elif not st.startswith('The course develops'): c['description'].append(anon(st))
        elif sec == 'comp':
            m = re.match(r'^[a-z]\) (.+)', st)
            if m: c['competences'].append(anon(m.group(1)))
        elif sec == 'out':
            m = re.match(r'^\d+\. (.+)', st)
            if m: c['outcomes'].append(anon(m.group(1)))
        elif sec == 'topics':
            m = re.match(r'^(.+?) \((\d+) hours\)$', st)
            if m: c['topics'].append({'title': m.group(1), 'hours': int(m.group(2)), 'subtopics': []}); continue
            m = re.match(r'^[ivx]+\) (.+)', st)
            if m and c['topics']: c['topics'][-1]['subtopics'].append(anon(m.group(1)))
        elif sec == 'res':
            c['resources'] = anon(st)
        elif sec == 'deliv':
            m = re.match(r'^[a-z]\) (.+)', st)
            if m: c['delivery'].append(m.group(1))
        elif sec == 'assess':
            if st.startswith('b) Summative'): sec = 'assess_s'; continue
            if st.startswith('•'): c['formative'].append(st.lstrip('• ').strip())
        elif sec == 'assess_s':
            if st.startswith('•'): c['summative'].append(st.lstrip('• ').strip())
        elif sec == 'read':
            m = re.match(r'^\d+\. (.+)', st)
            if m:
                r = m.group(1)
                if 'Kampala International University' in r:
                    r = 'Institutional internship and field attachment guidelines (2026).'
                c['readings'].append(anon(r))
    c['description'] = [d for d in c['description'] if d]
    courses.append(c)

with open(OUT, 'w', encoding='utf-8') as f:
    f.write('/* Generated from the curriculum by tools/parse_curriculum.py. Official course specifications. */\n')
    f.write('window.COURSE_SPECS = ' + json.dumps(courses, indent=1, ensure_ascii=False) + ';\n')
for c in courses:
    print(c['code'], c['title'], c['hours'], len(c['topics']), [len(t['subtopics']) for t in c['topics']], len(c['outcomes']), len(c['readings']))
