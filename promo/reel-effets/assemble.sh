# DM + snippet + retour au DM + fin, son compris
set -e;cd /tmp/w
cat d1/*.jpg e/*.jpg d2/*.jpg d3/*.jpg | ffmpeg -v error -y -f image2pipe -c:v mjpeg -framerate 30 -i - -i son2.wav -vf scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709 -c:v libx264 -preset medium -crf 15 -maxrate 25M -bufsize 40M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart edit-battle.mp4
