#!/usr/bin/env python3
"""
Builds an installable AEM (FileVault / CRX Package Manager) content package for Tata Capital pages.

Each page in content/ is converted to Universal Editor JCR with convert-pages.mjs (helix-importer
md2jcr with the project's component models) and written as a cq:Page under /content/exp-mord-agent
(paths.json maps /content/exp-mord-agent/ -> /).

Images referenced as images/<file> (fragment-relative, e.g. in nav/footer) are rewritten to
DAM paths under --dam and packaged as dam:Asset nodes from --images.

Filters:
  - every packaged page: mode="replace" -> the page on author matches the package exactly
  - DAM folder (--dam): mode="merge" -> packaged images are added, existing assets are kept
  - its parent pages (e.g. /tatacapital, /tatacapital/blog): mode="merge" -> created as empty
    placeholder pages only when missing; existing parent pages are left untouched

Usage:
  python3 tools/aem-packages/tatacapital/build-page-package.py \\
      --name exp-mord-agent-tatacapital-blog --version 1.0.0 \\
      content/tatacapital/blog/wfh/best-internet-plans-to-work-from-home.plain.html \\
      content/tatacapital/nav.plain.html content/tatacapital/footer.plain.html
Install: AEM author > Tools > Deployment > Packages (CRX Package Manager) > Upload Package > Install.
"""
import argparse
import mimetypes
import os
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SITE_ROOT = '/content/exp-mord-agent'
GROUP = 'exp-mord-agent'
DEFAULT_SCRIPTS = os.path.expanduser(
    '~/.excat-marketplaces/excat-marketplace/excat/skills/excat-content-import/scripts')
TITLES = {'tatacapital': 'Tata Capital', 'blog': 'Blog', 'wfh': 'WFH'}
NS = ('xmlns:jcr="http://www.jcp.org/jcr/1.0" xmlns:nt="http://www.jcp.org/jcr/nt/1.0" '
      'xmlns:dam="http://www.day.com/dam/1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" '
      'xmlns:sling="http://sling.apache.org/jcr/sling/1.0"')
mimetypes.add_type('image/svg+xml', '.svg')
mimetypes.add_type('image/webp', '.webp')


def esc(value):
    return value.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')


def placeholder_xml(title):
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<jcr:root xmlns:jcr="http://www.jcp.org/jcr/1.0" xmlns:nt="http://www.jcp.org/jcr/nt/1.0" '
            'xmlns:cq="http://www.day.com/jcr/cq/1.0" xmlns:sling="http://sling.apache.org/jcr/sling/1.0" '
            'jcr:primaryType="cq:Page">\n'
            '  <jcr:content cq:template="/libs/core/franklin/templates/page" '
            'sling:resourceType="core/franklin/components/page/v1/page" jcr:primaryType="cq:PageContent" '
            f'jcr:title="{esc(title)}">\n'
            '    <root jcr:primaryType="nt:unstructured" sling:resourceType="core/franklin/components/root/v1/root"/>\n'
            '  </jcr:content>\n</jcr:root>\n')


def folder_xml(title):
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<jcr:root {NS}\n'
            f'    jcr:primaryType="sling:OrderedFolder"\n    jcr:title="{esc(title)}">\n'
            f'    <jcr:content jcr:primaryType="nt:unstructured" jcr:title="{esc(title)}"/>\n</jcr:root>\n')


def asset_xml(name, mime):
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<jcr:root {NS}\n'
            f'    jcr:primaryType="dam:Asset">\n'
            f'    <jcr:content jcr:primaryType="dam:AssetContent">\n'
            f'        <metadata jcr:primaryType="nt:unstructured" dc:format="{mime}" dc:title="{esc(name)}"/>\n'
            f'        <related jcr:primaryType="nt:unstructured"/>\n'
            f'    </jcr:content>\n</jcr:root>\n')


def original_xml(mime):
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<jcr:root {NS}\n'
            f'    jcr:primaryType="nt:file">\n'
            f'    <jcr:content jcr:primaryType="nt:resource" jcr:mimeType="{mime}"/>\n</jcr:root>\n')


def filter_xml(pages, parents, dam=None):
    lines = [f'  <filter root="{SITE_ROOT}/{p}" mode="replace"/>' for p in sorted(pages)]
    if dam:
        lines.append(f'  <filter root="{dam}" mode="merge"/>')
    for p in sorted(parents):
        node = f'{SITE_ROOT}/{p}'
        lines.append(f'  <filter root="{node}" mode="merge">\n'
                     f'    <include pattern="{node}"/>\n'
                     f'    <include pattern="{node}/jcr:content(/.*)?"/>\n'
                     '  </filter>')
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<workspaceFilter version="1.0">\n'
            + '\n'.join(lines) + '\n</workspaceFilter>\n')


def properties_xml(name, version, description):
    now = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    return ('<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n'
            '<!DOCTYPE properties SYSTEM "http://java.sun.com/dtd/properties.dtd">\n<properties>\n'
            f'<entry key="name">{name}</entry>\n<entry key="group">{GROUP}</entry>\n'
            f'<entry key="version">{version}</entry>\n<entry key="description">{esc(description)}</entry>\n'
            f'<entry key="created">{now}</entry>\n<entry key="createdBy">exp-mord-agent</entry>\n'
            '<entry key="requiresRoot">false</entry>\n<entry key="allowIndexDefinitions">false</entry>\n'
            '<entry key="packageType">content</entry>\n</properties>\n')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('files', nargs='+', help='content/<path>.plain.html pages to package')
    ap.add_argument('--name', default='exp-mord-agent-tatacapital-pages')
    ap.add_argument('--version', default='1.0.0')
    ap.add_argument('--out', default=HERE, help='folder for the zip')
    ap.add_argument('--images', default=os.path.join(REPO, 'content', 'tatacapital', 'images'),
                    help='folder with the images referenced as images/<file>')
    ap.add_argument('--dam', default='/content/dam/exp-mord-agent/tatacapital', help='DAM folder for the images')
    ap.add_argument('--scripts', default=os.environ.get('SCRIPTS', DEFAULT_SCRIPTS),
                    help='folder with node_modules/@adobe/helix-importer and jsdom')
    args = ap.parse_args()

    with tempfile.TemporaryDirectory() as tmp:
        res = subprocess.run(['node', os.path.join(HERE, 'convert-pages.mjs'), REPO, tmp, *args.files],
                             env={**os.environ, 'SCRIPTS': args.scripts, 'DAM_IMAGES': args.dam}, capture_output=True, text=True)
        print(res.stdout.strip())
        if res.returncode or 'failed' in res.stdout:
            raise SystemExit(f'conversion failed\n{res.stderr}')
        pages = {}
        for d, _, names in os.walk(tmp):
            for n in names:
                if n.endswith('.xml'):
                    f = os.path.join(d, n)
                    ET.parse(f)  # fail on invalid XML rather than at install time
                    pages[os.path.relpath(f, tmp)[:-4]] = open(f, encoding='utf-8').read()

    ref = re.compile(re.escape(args.dam) + r'/([A-Za-z0-9._-]+)')
    assets = sorted({m for x in pages.values() for m in ref.findall(x)})
    missing = [a for a in assets if not os.path.isfile(os.path.join(args.images, a))]
    if missing:
        raise SystemExit(f'images not found in {args.images}: {", ".join(missing)}')

    parents = {'/'.join(p.split('/')[:i]) for p in pages for i in range(1, p.count('/') + 1)} - set(pages)
    out = os.path.join(args.out, f'{args.name}-{args.version}.zip')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('META-INF/vault/filter.xml', filter_xml(pages, parents, args.dam if assets else None))
        z.writestr('META-INF/vault/properties.xml', properties_xml(
            args.name, args.version,
            f'Tata Capital pages for Universal Editor under {SITE_ROOT}: ' + ', '.join(f'/{p}' for p in sorted(pages))
            + (f'; {len(assets)} images in {args.dam}' if assets else '')))
        if assets:
            parts = args.dam.strip('/').split('/')
            z.writestr(f'jcr_root/{args.dam.strip("/")}/.content.xml', folder_xml(TITLES.get(parts[-1], parts[-1])))
        for a in assets:
            base = f'jcr_root/{args.dam.strip("/")}/{a}'
            mime = mimetypes.guess_type(a)[0] or 'application/octet-stream'
            z.writestr(f'{base}/.content.xml', asset_xml(a, mime))
            with open(os.path.join(args.images, a), 'rb') as fh:
                z.writestr(f'{base}/_jcr_content/renditions/original', fh.read(), compress_type=zipfile.ZIP_STORED)
            z.writestr(f'{base}/_jcr_content/renditions/original.dir/.content.xml', original_xml(mime))
        for p in sorted(parents):
            title = TITLES.get(p.split('/')[-1], p.split('/')[-1])
            z.writestr(f'jcr_root{SITE_ROOT}/{p}/.content.xml', placeholder_xml(title))
        for p in sorted(pages):
            z.writestr(f'jcr_root{SITE_ROOT}/{p}/.content.xml', pages[p])
    print(f'{out}: {len(pages)} page(s) + {len(parents)} parent placeholder(s) + {len(assets)} image(s), '
          f'{os.path.getsize(out) / 1024:.1f} KB')


if __name__ == '__main__':
    main()
