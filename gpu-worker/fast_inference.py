import torch

##

def speed_up(model, compile=True):
    """Run the model's forward in bf16 (and compiled); outputs return as fp32 for the ODE solver."""
    forward = model.forward

    def fast_forward(*args, **kwargs):
        with torch.autocast("cuda", dtype=torch.bfloat16):
            return forward(*args, **kwargs).float()

    model.forward = torch.compile(fast_forward) if compile else fast_forward
