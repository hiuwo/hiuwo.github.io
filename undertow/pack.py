import base64,json,io
from PIL import Image
data=[]
for i in [*range(7),'dim/3']:
 f=io.BytesIO();Image.open(f'{i}.jpg').resize((960,720),Image.Resampling.LANCZOS).save(f,'JPEG',quality=83,optimize=True)
 data.append(['data:image/jpeg;base64,'+base64.b64encode(f.getvalue()).decode(),json.load(open(f'{i}.json'))])
s=open('frame.html').read().replace('STAGES_HERE',json.dumps(data))
for js in ['cast.js','play.js']:s=s.replace('<script src="'+js+'"></script>','<script>'+open(js).read()+'</script>')
open('index.html','w').write(s)
