"""Create the public project-page demo without changing the submission source."""
from pathlib import Path
import subprocess
import tempfile


def prepare_web_demo(source: Path, destination: Path):
    # The source's opening card occupies 0–4 seconds; preserve its fade timing.
    with tempfile.TemporaryDirectory(prefix='interrole-web-demo-') as work:
        title = Path(work) / 'title.png'
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-ss', '1', '-i', str(source),
            '-frames:v', '1', '-vf',
            "drawbox=x=400:y=606:w=480:h=54:color=0x171f2f:t=fill,"
            "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:"
            "text='InterRole · Research video':fontsize=22:fontcolor=0x9aa7bb:"
            "x=(w-text_w)/2:y=624",
            '-threads', '1', str(title)
        ], check=True)
        output = Path(work) / 'demo.mp4'
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-i', str(source),
            '-loop', '1', '-framerate', '25', '-i', str(title),
            '-filter_complex',
            '[1:v]trim=duration=4,setpts=PTS-STARTPTS,format=yuv420p,'
            'fade=t=in:st=0:d=0.36,fade=t=out:st=3.64:d=0.36[intro];'
            '[0:v]trim=start=4,setpts=PTS-STARTPTS[body];'
            '[intro][body]concat=n=2:v=1:a=0[out]',
            '-map', '[out]', '-c:v', 'libx264', '-preset', 'fast', '-crf', '23',
            '-threads', '4', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
            str(output)
        ], check=True)
        destination.write_bytes(output.read_bytes())
    subprocess.run([
        'ffmpeg', '-y', '-loglevel', 'error', '-ss', '1', '-i', str(destination),
        '-frames:v', '1', '-vf', 'scale=800:-2', '-threads', '1',
        str(destination.with_suffix('.webp'))
    ], check=True)


if __name__ == '__main__':
    here = Path(__file__).resolve().parent
    prepare_web_demo(here.parents[1] / 'demo/demo_video.mp4', here / 'assets/demo.mp4')
