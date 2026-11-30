import os
import boto3
from botocore.config import Config

##

BUCKET = os.environ["R2_BUCKET_NAME"]

s3 = boto3.client(
    "s3",
    endpoint_url=(
        f"https://{os.environ['R2_ACCOUNT_ID']}"
        ".r2.cloudflarestorage.com"
    ),
    aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
    region_name="auto",
    config=Config(signature_version="s3v4")
)

##

def upload_file(file_path, job_id):
    key = f"animations/{job_id}/{file_path.name}"

    content_type = (
        "model/gltf-binary"
        if file_path.suffix.lower() == ".glb"
        else "application/octet-stream"
    )

    s3.upload_file(
        str(file_path),
        BUCKET,
        key,
        ExtraArgs={"ContentType": content_type}
    )

    url = s3.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": BUCKET,
            "Key": key
        },
        ExpiresIn=3600
    )

    return {
        "filename": file_path.name,
        "key": key,
        "url": url,
        "size": file_path.stat().st_size
    }

# Bump when rig preprocessing changes, so cached rigs get redone (v2: animal labels, grafted tails)
RIG_CACHE_VERSION = "v2"

def rig_prefix(character_key):
    return f"rigs/{character_key}/{RIG_CACHE_VERSION}/"

def upload_rig(character_key, rig_dir):
    files = sorted(path for path in rig_dir.rglob("*") if path.is_file())

    # summary.json goes last, so an interrupted upload never looks complete
    files.sort(key=lambda path: path.name == "summary.json")

    for path in files:
        s3.upload_file(
            str(path),
            BUCKET,
            rig_prefix(character_key) + path.relative_to(rig_dir).as_posix()
        )

def download_rig(character_key, rig_dir):
    prefix = rig_prefix(character_key)
    pages = s3.get_paginator("list_objects_v2").paginate(Bucket=BUCKET, Prefix=prefix)
    keys = [item["Key"] for page in pages for item in page.get("Contents", [])]

    if prefix + "summary.json" not in keys:
        return False

    for key in keys:
        destination = rig_dir / key[len(prefix):]
        destination.parent.mkdir(parents=True, exist_ok=True)
        s3.download_file(BUCKET, key, str(destination))

    return True

def download_character(key, destination):
    if not key.startswith("characters/"):
        raise ValueError("Invalid character key")

    s3.download_file(
        BUCKET,
        key,
        str(destination)
    )

    return destination
