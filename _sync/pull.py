"""GitHub Actions: fetch and verify approved files, then prepare Pages artifact."""
import hashlib,json,os,re,shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path,PurePosixPath
from urllib.request import Request,urlopen
from urllib.parse import urlencode
root=Path.cwd();out=root/'site-output'
origin=os.environ['FESTIVAL_EXPORT_URL'].rstrip('/')
token=os.environ['FESTIVAL_EXPORT_TOKEN']
def get(route):
    with urlopen(Request(origin+route,headers={'Authorization':'Bearer '+token}),timeout=90) as r:return r.read()
manifest=json.loads(get('/api/public-export/manifest'))
listing=manifest['files'];version=manifest['version']
if not re.fullmatch('[0-9a-f]{64}',version) or not 8<=len(listing)<=2000:raise ValueError('Invalid manifest')
tracker=root/'.public-sync.json'
previous=json.loads(tracker.read_text()) if tracker.exists() else {}
if previous.get('version')==version:
    Path(os.environ['GITHUB_OUTPUT']).open('a').write('changed=false\n')
    print('Public content unchanged')
    raise SystemExit()
total=0
for name,info in listing.items():
    p=PurePosixPath(name)
    if p.is_absolute() or '..' in p.parts or '\\' in name or (name!='.nojekyll' and any(x.startswith('.') for x in p.parts)):raise ValueError('Invalid export path')
    if any(x in ('管理サイト','_editor','manage','api','非公開原本') for x in p.parts):raise ValueError('Private path blocked')
    if p.suffix.lower() not in ('.html','.css','.js','.jpg','.jpeg','.png','.webp','.gif','.ico','.svg','.woff','.woff2','.txt') and name!='.nojekyll':raise ValueError('Invalid file type')
    total+=info['size']
if total>250*1024*1024:raise ValueError('Export too large')
out.mkdir(exist_ok=True)
def prepare_file(item):
    name,info=item
    downloaded=0
    old=root/name
    data=old.read_bytes() if old.is_file() else None
    if data is None or hashlib.sha256(data).hexdigest()!=info['sha256']:
        data=get('/api/public-export/file?'+urlencode({'name':name,'version':version}));downloaded=1
    if len(data)!=info['size'] or hashlib.sha256(data).hexdigest()!=info['sha256']:raise ValueError('Export changed; refusing partial publication')
    if name.endswith('.html') and b'noindex' not in data:raise ValueError('Missing search exclusion')
    dest=out/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
    return downloaded
# Bound simultaneous requests; any failed verification prevents publication.
with ThreadPoolExecutor(max_workers=4) as pool:
    downloads=sum(pool.map(prepare_file,listing.items()))
# Only modify tracked public content after every download has been verified.
old_names=previous.get('files',[])
if not old_names:
    old_names=[p.relative_to(root).as_posix() for folder in ('HP','画像') for p in (root/folder).rglob('*') if p.is_file()]
    old_names += [p.name for p in root.glob('*.html')]
for name in old_names:
    dest=(root/name).resolve()
    if not dest.is_relative_to(root.resolve()):raise ValueError('Invalid previous path')
    if name not in listing and dest.is_file():dest.unlink()
for name in listing:
    dest=root/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(out/name,dest)
tracker.write_text(json.dumps({'version':version,'files':sorted(listing)},ensure_ascii=False,indent=2),encoding='utf8')
Path(os.environ['GITHUB_OUTPUT']).open('a').write('changed=true\n')
print(f'Verified {len(listing)} public files; downloaded {downloads}')
