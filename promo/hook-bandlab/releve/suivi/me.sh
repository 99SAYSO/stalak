node /tmp/essaiMain.mjs && python3 - <<'P'
import cv2,numpy as np
a=cv2.imread('/tmp/rh/0030.png'); b=cv2.imread('/tmp/n1/main30.png'); c=lambda i:cv2.resize(i[450:800,500:720],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); cv2.imwrite('/tmp/v/der/me.jpg',np.hstack([c(a),c(b)]),[1,93])
d=np.abs(a[450:800,500:720].astype(int)-b[450:800,500:720]).mean(2); print('écart moyen',d.mean().round(2),'95 %',np.percentile(d,95))
P
