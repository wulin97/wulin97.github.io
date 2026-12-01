"""Copy the paper's own media into a portable, build-free project page."""
from pathlib import Path
import json
import shutil
import subprocess
from PIL import Image
from prepare_web_demo import prepare_web_demo

HERE = Path(__file__).resolve().parent
PAPER = HERE.parents[1]
OUT = HERE / 'assets'
OUT.mkdir(exist_ok=True)
files = {
 'demo.mp4': 'demo/demo_video.mp4',
 'bend-original.mp4': 'videos/qualitative/case_bend_normal.mp4',
 'bend-swapped.mp4': 'videos/qualitative/case_bend_swap.mp4',
 'massage-original.mp4': 'videos/qualitative/case_massage_normal.mp4',
 'massage-swapped.mp4': 'videos/qualitative/case_massage_swap.mp4',
 'push-original.mp4': 'videos/qualitative_supp/G001T001A007R011_normal.mp4',
 'push-swapped.mp4': 'videos/qualitative_supp/G001T001A007R011_swap.mp4',
 'retrieve-push-ours.mp4': 'videos/retrieval/top1/push_interrole.mp4',
 'retrieve-push-baseline.mp4': 'videos/retrieval/top1/push_llammo_style.mp4',
 'retrieve-pull-ours.mp4': 'videos/retrieval/top1/pull_interrole.mp4',
 'retrieve-pull-baseline.mp4': 'videos/retrieval/top1/pull_llammo_style.mp4',
 'robot-push-ours.mp4': 'figures/retrieval/top1_robot/G043T001A007R018__original__retarget_vs_rl.mp4',
 'robot-push-baseline.mp4': 'figures/retrieval/top1_robot/G046T001A007R014__original__retarget_vs_rl.mp4',
 'robot-pull-ours.mp4': 'figures/retrieval/top1_robot/G048T001A008R019__swapped__retarget_vs_rl.mp4',
 'robot-pull-baseline.mp4': 'figures/retrieval/top1_robot/G059T000A008R029__swapped__retarget_vs_rl.mp4',
 'transfer-original.mp4': 'videos/crossdataset/ih631_normal.mp4',
 'transfer-swapped.mp4': 'videos/crossdataset/ih631_swap.mp4',
}
for name, source in files.items():
 if name == 'demo.mp4':
  prepare_web_demo(PAPER / source, OUT / name)
 else:
  shutil.copy2(PAPER / source, OUT / name)
 if name.endswith('.mp4'):
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '1.0', '-i', str(OUT/name),
   '-frames:v','1','-vf','scale=800:-2','-threads','1',str((OUT/name).with_suffix('.webp'))],check=True)
for key, src in [('original','teaser_normal'),('swapped','teaser_swap')]:
 Image.open(PAPER/f'figures/teaser/{src}.png').save(OUT/f'hero-{key}.webp',quality=92)
publication = json.loads((OUT/'sources.json').read_text()).get('publication', {}) if (OUT/'sources.json').exists() else {}
(OUT/'sources.json').write_text(json.dumps(dict(publication=publication, paper_title='InterRole: Late-Binding Interaction Evidence for Participant-Grounded Two-Person Motion Understanding',
 media=files, web_edits={'demo.mp4': 'Opening card footer replaced with InterRole · Research video for the public project page; submission source remains unchanged.'}, content_sources=['sec/0_abstract.tex','sec/3_method.tex','sec/4_experiment.tex','figures/fig_qualitative.tex','figures/fig_qualitative_supp_more.tex','figures/fig_retrieval_main.tex','figures/fig_robot_supp.tex'],
 notes='Qualitative excerpts are abbreviated from the paper, not live inference. Transfer uses the separately trained joint20 Task x Stream variant. Author and publication metadata are verified against arXiv:2611.36812; public code URL remains unannounced.'),indent=2)+'\n')
print(f'Prepared {len(files)} source assets and video posters in {OUT}')
