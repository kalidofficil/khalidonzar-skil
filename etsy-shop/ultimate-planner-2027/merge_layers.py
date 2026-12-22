"""Put the shared page frame under each content page. Usage: merge_layers.py content.pdf frames.pdf map.json out.pdf
map.json lists, for each content page, the frame pages to draw under it, bottom first (an empty list for none).
Each frame becomes one Form XObject that every page reuses, which keeps the PDF small. Links and named destinations are untouched."""
import json, sys
import pikepdf

content, frames, mapping, out = sys.argv[1:5]
pdf = pikepdf.open(content)
fr = pikepdf.open(frames)
idx = json.load(open(mapping))
assert len(idx) == len(pdf.pages), (len(idx), len(pdf.pages))
forms = {}
for i, page in enumerate(pdf.pages):
    mb = page.mediabox
    for k in reversed(idx[i]):  # each underlay goes below the last one, so add the top layer first
        if k not in forms:
            forms[k] = pdf.copy_foreign(fr.pages[k].as_form_xobject())
        page.add_underlay(forms[k], pikepdf.Rectangle(float(mb[0]), float(mb[1]), float(mb[2]), float(mb[3])))
pdf.remove_unreferenced_resources()
pdf.save(out, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True)
