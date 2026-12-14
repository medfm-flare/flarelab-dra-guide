#!/bin/bash
#SBATCH --job-name=hello-gpu
#SBATCH --nodes=1
#SBATCH --gpus-per-node=nvidia_h100_80gb_hbm3_1g.10gb:1
#SBATCH --cpus-per-task=1
#SBATCH --mem=8G
#SBATCH --time=00:10:00
#SBATCH --output=logs/%x_%j.out

set -eu
module load python/3.11
: "${SLURM_TMPDIR:=/localscratch/$USER.$SLURM_JOB_ID.0}"
virtualenv --no-download "$SLURM_TMPDIR/env"
source "$SLURM_TMPDIR/env/bin/activate"
pip install --no-index --quiet torch
nvidia-smi --query-gpu=name,memory.total --format=csv
python gpu_hello.py
