import sys,types
for n in ('mediapipe.tasks.cc','mediapipe.tasks.cc.metadata','mediapipe.tasks.cc.metadata.python'): sys.modules[n]=types.ModuleType(n)
m=types.ModuleType('mediapipe.tasks.cc.metadata.python._pywrap_metadata_version'); m.GetMinimumMetadataParserVersion=lambda b:'1.0.0'; sys.modules[m.__name__]=m; sys.modules['mediapipe.tasks.cc.metadata.python']._pywrap_metadata_version=m
