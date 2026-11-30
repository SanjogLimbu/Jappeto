FROM ioki9k/kinetra-worker:v6

# The base image ships the model as /app/UniMate and has no Claude SDK.
# A link gives it the new name; moving it would copy the checkpoint into a new layer.
RUN ln -s /app/UniMate /app/ai_model \
    && python -m pip install --no-cache-dir anthropic==2.14.0

WORKDIR /app/ai_model

# Code from this repo replaces the base image's copy (the checkpoint stays)
COPY ai_model/unimate /app/UniMate/unimate
COPY ai_model/data_process /app/UniMate/data_process

COPY storage.py /app/storage.py
COPY prompt_rewrite.py /app/prompt_rewrite.py
COPY handler.py /app/handler.py

CMD ["python", "-u", "/app/handler.py"]
