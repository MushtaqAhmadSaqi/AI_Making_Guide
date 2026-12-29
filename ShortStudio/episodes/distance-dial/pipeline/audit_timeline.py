"""Check timing and audio/video streams for a storyboard and its local movie.
Usage: python audit_timeline.py storyboard.json movie.mp4 [--width 1080 --height 1920]
"""
import argparse,json,subprocess
from fractions import Fraction
from pathlib import Path

def check(timeline,movie,width,height):
    board=json.loads(Path(timeline).read_text())
    fps=Fraction(str(board['fps']))
    shots=board['shots']
    if not shots or fps<=0:
        raise ValueError('Empty timeline or invalid frame rate')
    expected=0
    for n,shot in enumerate(shots,1):
        start,end=shot['frame'],shot['exitFrame']
        if start!=expected or end<=start or type(start)!=int or type(end)!=int:
            raise ValueError(f'Shot {n} has a gap, overlap or invalid frame interval')
        if not shot.get('purpose'):
            raise ValueError(f'Shot {n} needs a purpose')
        for key,frame in [('start',start),('end',end)]:
            if key in shot and abs(shot[key]*float(fps)-frame)>.5:
                raise ValueError(f'Shot {n} has a conflicting {key} time')
        expected=end
    if expected!=board['frames']:
        raise ValueError('Final shot and total disagree')
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',movie]))
    v=next(x for x in info['streams'] if x['codec_type']=='video')
    if (v['width'],v['height'])!=(width,height) or Fraction(v['avg_frame_rate'])!=fps:
        raise ValueError('Picture format differs from plan')
    if int(v['nb_frames'])!=expected:
        raise ValueError('Frame count differs from plan')
    audio=[s for s in info['streams'] if s['codec_type']=='audio']
    if any(abs(float(s['duration'])-float(expected/fps))>.08 for s in audio):
        raise ValueError('Audio duration differs from plan')
    print(json.dumps(dict(scenes=len(shots),frames=expected,seconds=float(expected/fps),
                          audioStreams=len(audio),seams=[round(float(s['frame']/fps),5) for s in shots[1:]])))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('board')
    p.add_argument('movie')
    p.add_argument('--width',type=int,default=1080)
    p.add_argument('--height',type=int,default=1920)
    a=p.parse_args()
    check(a.board,a.movie,a.width,a.height)
