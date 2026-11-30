from pathlib import Path
p=Path('tools/publish516/render-load.cjs');s=p.read_text();s=s.replace("path=require('node:path'),{load}","path=require('node:path'),crypto=require('node:crypto'),{load}")
anchor=' const nativeData=()=>';assert s.count(anchor)==1
s=s.replace(anchor," const sourceInputs554=new Map(files.map(file=>[file,fs.readFileSync(path.join(prerequisites.root,'dist',file))])),rendererSourcePins554=Object.fromEntries([...sourceInputs554].map(([file,bytes])=>[file,crypto.createHash('sha256').update(bytes).digest('hex')]));\n"+anchor)
s=s.replace("vm.runInContext(fs.readFileSync(path.join(prerequisites.root,'dist',file),'utf8'),sb,{filename:file});","vm.runInContext((sourceInputs554.get(file)||fs.readFileSync(path.join(prerequisites.root,'dist',file))).toString('utf8'),sb,{filename:file});")
s=s.replace('prerequisites.execute(file,sb);','prerequisites.execute(file,sb,sourceInputs554.get(file).toString(\'utf8\'));')
s=s.replace('const renderMetadata={files,owners,images,','const renderMetadata={files,owners,images,rendererSourcePins554,')
p.write_text(s,newline='\n')
p=Path('tools/publish516/published-manifest.cjs');s=p.read_text();s=s.replace('execute(file,sb){','execute(file,sb,source554){').replace("vm.runInContext(fs.readFileSync(path.join(runtime.root,'dist',file),'utf8'),sb,{filename:file});","vm.runInContext(source554??fs.readFileSync(path.join(runtime.root,'dist',file),'utf8'),sb,{filename:file});")
p.write_text(s,newline='\n')
p=Path('tools/publish516/published-render.cjs');s=p.read_text();old="r.renderMetadata.published.rendererSourcePins=Object.fromEntries(r.renderMetadata.files.map(file=>[file,crypto.createHash('sha256').update(fs.readFileSync(path.join(runtime.root,'dist',file))).digest('hex')]));";assert s.count(old)==1
s=s.replace(old,"r.renderMetadata.published.rendererSourcePins={...r.renderMetadata.rendererSourcePins554};\n for(const[file,hash]of Object.entries(r.renderMetadata.published.rendererSourcePins))if(crypto.createHash('sha256').update(fs.readFileSync(path.join(runtime.root,'dist',file))).digest('hex')!==hash)throw Error('Renderer source changed during image readiness: '+file);")
p.write_text(s,newline='\n');print('Renderer now executes and hashes the same captured bytes before asynchronous image readiness; mid-load source changes fail closed')
