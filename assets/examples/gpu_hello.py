import time
import torch

gpu = torch.device("cuda:0")
print("GPU:", torch.cuda.get_device_name(gpu), flush=True)
print(f"Visible CUDA memory: {torch.cuda.get_device_properties(gpu).total_memory / 2**30:.2f} GiB", flush=True)
torch.cuda.reset_peak_memory_stats(gpu)
a = torch.randn(8192, 8192, device=gpu)
b = torch.randn_like(a)
out = torch.empty_like(a)
torch.cuda.synchronize()
start = time.monotonic()
count = 0
while time.monotonic() - start < 120:
    torch.mm(a, b, out=out)
    torch.cuda.synchronize()
    count += 1
print(f"{count} matmuls of 8192x8192 in {time.monotonic() - start:.1f} s", flush=True)
print(f"Peak GPU memory: {torch.cuda.max_memory_allocated(gpu) / 2**30:.2f} GiB", flush=True)
