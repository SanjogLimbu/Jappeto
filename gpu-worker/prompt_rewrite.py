import os
import re
import numpy as np
import anthropic

##

# A short fixed-format rewrite on every job, so the fast model
MODEL = "claude-haiku-5-5"

# Prompts from the model's own examples, in the style of its training captions
EXAMPLES = [
    "An object walks forward.",
    "An object runs forward.",
    "An object jumps in place.",
    "An object dances in place.",
    "An object falls forward.",
    "An object kicks with the right leg.",
    "An object punches forward with its right arm.",
    "An object cheers with its arms raised.",
    "An object trots forward.",
    "An object rears up on its hind legs.",
    "An object flaps its wings.",
    "An object strikes forward.",
    "An object swims and turns around.",
    "An object bites forward.",
    "An object closes its petals and bends its stem.",
    "An object squats and then stands up.",
    "An object turns around in place."
]

SYSTEM = f"""You rewrite animation requests into captions for a text-to-motion model.
It was trained on captions like these and follows prompts in this style best:
{chr(10).join(EXAMPLES)}

Rules:
- Start with "An object".
- One short sentence describing one motion, ending with a period.
- Use the plainest, most common wording, like the examples ("An object sits down.", not "An object lowers its spine and sits back on its hind legs."). Only add how body parts move when the request asks for it.
- Describe the movement, not the character's identity, looks, mood or setting.
- Use only body parts the character has (listed with the request). If the request needs parts it lacks, describe the closest motion it can do.
- Mention left or right only when the request depends on it.
- Reply with the caption only."""

##

def body_parts(rig_dir):
    cond = next(iter(np.load(rig_dir / "cond.npy", allow_pickle=True).item().values()))
    names = cond.get("clean_joint_names", cond["joint_names"])

    return ", ".join(sorted({re.sub(r"^(left|right)\s+", "", str(name), flags=re.I) for name in names}))


def rewrite_prompt(prompt, rig_dir):
    """The prompt in training-caption style, or the original when the rewrite fails."""
    try:
        client = anthropic.Anthropic(api_key=os.environ["CLAUDE_API_KEY"], timeout=30, max_retries=1)

        response = client.messages.create(
            model=MODEL,
            max_tokens=4000,
            output_config={"effort": "high"},
            system=SYSTEM,
            messages=[{
                "role": "user",
                "content": f"Body parts: {body_parts(rig_dir)}\n\nRequest: {prompt}"
            }]
        )

        caption = "".join(block.text for block in response.content if block.type == "text").strip()

        if response.stop_reason == "end_turn" and caption.startswith("An object") and "\n" not in caption and len(caption) <= 200:
            return caption

        print(f"Prompt rewrite rejected: {caption!r}", flush=True)
    # A failed rewrite must never block the generation
    except (anthropic.APIError, KeyError) as error:
        print(f"Prompt rewrite failed: {error}", flush=True)

    return prompt
