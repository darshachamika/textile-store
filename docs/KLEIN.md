# Optional local fitting room

The /try-on selector supports the existing FASHN service and a local [FLUX.2 Klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) integration. The local option is a general two-reference image editor. It may alter faces and garment details. It cannot determine physical fit. No live Klein generation was tested. No model binaries are bundled.

## Windows setup for later

1. Use a private directory outside the repository, for example D:/LumaModels. Extract the Windows CPU x64 archive from [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp/releases/tag/master-1278-f5917dd) there. Keep sd-cli.exe and its accompanying DLLs together. See the [FLUX.2 editing examples](https://github.com/leejet/stable-diffusion.cpp/blob/f5917dd/docs/models/flux2.md).
2. Place the following three files alongside sd-cli.exe. The model files total about 5.44 GB. Check the download hashes against their source listings.

| File | Source |
| --- | --- |
| flux-2-klein-4b-Q4_K_M.gguf | [Unsloth Klein 4B](https://huggingface.co/unsloth/FLUX.2-klein-4B-GGUF/tree/a09d5bb51ac4000ccd9643d10e9db3ed14200508) |
| Qwen3-4B-Q4_K_M.gguf | [Unsloth Qwen3 4B](https://huggingface.co/unsloth/Qwen3-4B-GGUF/tree/22c9fc8a8c7700b76a1789366280a6a5a1ad1120) |
| flux2-vae.safetensors | [Comfy-Org VAE](https://huggingface.co/Comfy-Org/flux2-klein/tree/5b3abca5c0dc1ecd4eaf3340868d09063fc1c965/split_files/vae) |

3. Add LUMA_KLEIN_DIR=D:/LumaModels to .env.local and restart npm run dev. No HF_TOKEN is used for local generation. Select Local server on /try-on. The availability check verifies nonempty files only. Test the model with a synthetic portrait before relying on it.

## Behavior

The server runs one local job at a time per Node process. A temporary directory holds the normalized portrait, dress and output. The server cleans up after completion, cancellation or failure. A hard crash can leave files behind. Local means the Next.js host, which is the shopper's PC only when the server runs there. The selector clears photos when switching services. There is no automatic cloud fallback.

The CLI gets four steps, two reference images and a 15-minute timeout. CPU performance and compatibility depend on the machine and runtime build. Use a persistent Node server with long request timeouts, private access and sufficient RAM. This is unsuitable for a static site or short-lived serverless environment.
