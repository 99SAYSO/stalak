import sys; sys.path.insert(0,'/tmp')
import cv2,numpy as np
def rect(d,n,q,w,h):
    s=cv2.imread(f'{d}/{n:04d}.'+('png' if d=='rh' else 'jpg')); s=cv2.resize(s,(720,1280),interpolation=cv2.INTER_CUBIC) if s.shape[1]!=720 else s
    H=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(q)); return cv2.warpPerspective(s,H,(w,h),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_CUBIC)
