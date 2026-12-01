"""Render web retrieval clips from the corrected geometry behind main_supp figures.

The older aaa_latex/videos/retrieval exports predate the axis correction.
Never use those clips as the source for these four web assets.
"""
from pathlib import Path
import hashlib
import json
import os
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
GEOMETRY = ROOT / 'two_person_no_prior/visualization/results/interx/smpl/axis_fixed/retrieval'
RENDERER = ROOT / 'two_person_no_prior/visualization/src/render_interx_smpl_paper.py'
CASES = {
    'push-ours': 'G043T001A007R018__original',
    'push-baseline': 'G046T001A007R014__original',
    'pull-ours': 'G048T001A008R019__swapped',
    'pull-baseline': 'G059T000A008R029__swapped',
}


def prepare_retrieval_assets():
    out = HERE / 'assets'
    record_path = out / 'retrieval-rendering.json'
    records = json.loads(record_path.read_text()) if record_path.exists() else {}
    env = dict(os.environ, CUDA_VISIBLE_DEVICES='')
    def render_one(item):
        name, sample = item
        source = GEOMETRY / sample / 'vertices.npz'
        signature = {'geometry': str(source.relative_to(ROOT)),
                     'sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
                     'renderer': 'axis_fixed_cpu_960x720_16samples_v1'}
        target = out / f'retrieve-{name}.mp4'
        if records.get(name) == signature and target.exists():
            return name, signature
        print(f'Rendering corrected retrieval: {name} ({sample})', flush=True)
        with tempfile.TemporaryDirectory(prefix=f'interrole-{name}-') as temp:
            work = Path(temp)
            with (work / 'render.log').open('w') as log:
                subprocess.run([
                    'blender', '-b', '-t', '8', '--python', str(RENDERER), '--',
                    '--input-npz', str(source), '--azimuth-from-npz', str(source),
                    '--output-dir', str(work), '--layouts', 'video',
                    '--swap-view', 'opposite', '--width', '960', '--height', '720',
                    '--samples', '16'
                ], env=env, stdout=log, stderr=subprocess.STDOUT, check=True)
            # Corrected packages sample the original 120 Hz motions at stride 12.
            subprocess.run([
                'ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
                'color=white:s=960x720:r=10', '-framerate', '10', '-i',
                str(work / 'video_frames/frame_%04d.png'), '-filter_complex',
                '[0:v][1:v]overlay=shortest=1,format=yuv420p', '-threads', '4',
                '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart',
                str(work / 'corrected.mp4')
            ], check=True)
            target.write_bytes((work / 'corrected.mp4').read_bytes())
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-ss', '1', '-i', str(target),
            '-frames:v', '1', '-vf', 'scale=800:-2', '-threads', '1',
            str(target.with_suffix('.webp'))
        ], check=True)
        print(f'Prepared {target.name}', flush=True)
        return name, signature

    with ThreadPoolExecutor(max_workers=2) as pool:
        for name, signature in pool.map(render_one, CASES.items()):
            records[name] = signature
            record_path.write_text(json.dumps(records, indent=2) + '\n')


if __name__ == '__main__':
    prepare_retrieval_assets()
