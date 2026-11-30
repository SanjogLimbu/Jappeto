import runpod
import torch
import subprocess
import tempfile
import sys
import os
import json
from pathlib import Path
from storage import upload_file, download_character, download_rig, upload_rig
from prompt_rewrite import rewrite_prompt

##

ROOT = Path("/app/ai_model")
MODEL = ROOT / "outputs/unimate_uniml3d_f60_v3"

# Guidance strength; at 1.0 the sampler ignores the prompt
CFG_SCALE = 3.0
FRAME_RATES = (24, 30, 60)

os.chdir(ROOT)
sys.path.insert(0, str(ROOT))

from data_process.mesh_animation.sample_manifest import build_jobs
from unimate.inference.sample import InferenceArgs, load_model, main as sample

# Loaded once per worker, so jobs skip the checkpoint and text encoder load
LOADED = load_model(str(MODEL))

##

def run_command(command, stage):
    print(f"Starting {stage}", flush=True)

    result = subprocess.run(
        command,
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=900
    )

    print(result.stdout, flush=True)
    print(result.stderr, flush=True)

    if result.returncode != 0:
        raise RuntimeError(
            f"{stage} failed\n"
            f"Exit code: {result.returncode}\n"
            f"STDOUT:\n{result.stdout[-6000:]}\n"
            f"STDERR:\n{result.stderr[-6000:]}"
        )


def prepare_rig(character_key, temp_path):
    extension = Path(character_key).suffix.lower()

    if not character_key.startswith("characters/") or extension not in [".fbx", ".glb"]:
        raise ValueError("Only FBX and GLB characters are supported")

    rig_dir = temp_path / "rig"

    # Preprocessing (and its joint labelling) runs once per character
    if download_rig(character_key, rig_dir):
        return rig_dir

    character_path = temp_path / f"character{extension}"

    download_character(
        character_key,
        character_path
    )

    run_command([
        sys.executable,
        "-m", "data_process.rig_preprocess",
        "run",
        "--input", str(character_path),
        "--output_dir", str(rig_dir),
        "--exp_dir", str(MODEL),
        "--no_review"
    ], "Rig preprocessing")

    summary_path = rig_dir / "summary.json"

    if summary_path.exists():
        summary = json.loads(
            summary_path.read_text()
        )

        limit = summary.get("model_joint_limit") or {}

        if limit.get("fits") is False:
            raise RuntimeError(
                f"This rig has {summary.get('n_joints')} joints but the model "
                f"takes at most {limit.get('max_joints')}. Remove finger, face "
                "or accessory bones and upload it again."
            )

    if not (rig_dir / "cond.npy").exists():
        raise RuntimeError("Rig preprocessing failed")

    if not list(rig_dir.glob("*.glb")):
        raise RuntimeError("No canonical character mesh")

    upload_rig(character_key, rig_dir)

    return rig_dir


def export_animations(samples_dir, loop, in_place, fps):
    jobs, problems = build_jobs(str(samples_dir))

    if problems:
        raise RuntimeError("Animation export failed\n" + "\n".join(problems))

    for anim, char, cond, dataset_type in jobs:
        # The pip bpy module, not the system Blender, whose Python has no numpy
        run_command([
            sys.executable,
            "data_process/mesh_animation/animate_motion.py", "--",
            f"--dataset_type={dataset_type}",
            f"--anim_path={anim}",
            f"--char_path={char}",
            f"--cond_path={cond}",
            f"--output_dir={samples_dir / 'animated'}",
            *(["--loop"] if loop else []),
            *(["--in_place"] if in_place else []),
            f"--fps={fps}"
        ], "Animation export")


def handler(job):
    data = job["input"]
    job_id = job["id"]

    prompt = data.get("prompt")
    character_key = data.get("character_key")
    loop = data.get("loop") is True
    # Game engines usually move the character themselves, so clips stay in place unless asked
    in_place = data.get("in_place") is not False
    fps = data.get("fps", 30)

    if not isinstance(prompt, str) or not prompt.strip():
        raise ValueError("Invalid prompt")

    if fps not in FRAME_RATES:
        raise ValueError("Invalid fps")

    if len(prompt) > 1000:
        raise ValueError("Prompt is too long")

    if not isinstance(character_key, str):
        raise ValueError("Missing character")

    if not torch.cuda.is_available():
        raise RuntimeError("GPU is unavailable")

    with tempfile.TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)
        output_dir = temp_path / "samples"

        asset = prepare_rig(character_key, temp_path)

        # The model follows prompts best in its training-caption style
        model_prompt = rewrite_prompt(prompt, asset)

        # Generate AI animation (previews are skipped, only the motion is saved)
        sample(InferenceArgs(
            exp_dir=str(MODEL),
            asset=(str(asset),),
            prompt=(model_prompt,),
            num_repetitions=1,
            cfg_scale=CFG_SCALE,
            # Matches the default adaptive solver within ~1% at 3.5x the speed
            sampling_method="midpoint",
            sampling_steps=25,
            only_save_motion=True,
            output_dir=str(output_dir)
        ), loaded=LOADED)

        export_animations(output_dir, loop, in_place, fps)

        glb_files = list(output_dir.rglob("*.glb"))
        fbx_files = list(output_dir.rglob("*.fbx"))

        if not glb_files and not fbx_files:
            raise RuntimeError("No animation files found")

        # Upload generated files
        return {
            "message": "Animation generated and uploaded",
            "prompt": prompt,
            "model_prompt": model_prompt,
            "character": character_key,
            "glb_files": [
                upload_file(file, job_id)
                for file in glb_files
            ],
            "fbx_files": [
                upload_file(file, job_id)
                for file in fbx_files
            ]
        }

##

runpod.serverless.start({
    "handler": handler
})
