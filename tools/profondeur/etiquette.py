import stub
from mediapipe.tasks.python.metadata.metadata_writers import metadata_writer as mw, metadata_info as mi
b=bytearray(open('/tmp/dav/da196f.tflite','rb').read())
w=mw.MetadataWriter(b); w.add_general_info('Depth','Depth Anything V2 Small (Apache 2.0), weights in 8 bits')
w.add_image_input([0.0],[255.0])
try: w._output_mds
except Exception as e: print(e)
from mediapipe.tasks.metadata import metadata_schema_py_generated as S
from mediapipe.tasks.python.metadata.metadata_writers import image_segmenter as g
w.add_segmentation_output() if hasattr(w,'add_segmentation_output') else print([m for m in dir(w) if m[0]!='_'])
from mediapipe.tasks.python.metadata import metadata as MD; MD.convert_to_json=lambda b:""
out,js=w.populate(); open('/tmp/dav/proche.tflite','wb').write(out); print(js[:900])
