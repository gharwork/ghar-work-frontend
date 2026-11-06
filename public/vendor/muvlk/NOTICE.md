This private GharWork integration bundles the authorized @muvlk/sdk 0.2.0 source
from https://github.com/ItSheikhSalman/aethera-chat at commit
99e417448366de0002fec5b2ebd747fb21a5ad9b. No public npm publication is implied.

browser.js and media-worker.js are built from packages/sdk/src/index.ts and
packages/sdk/src/mediaWorker.ts with the original shared native transport/media
cryptography. They remain adjacent so the SDK's module-relative worker loads.
The SDK's original bundled dependency license notices are retained in the files.
manifest.json records the built artifacts' SHA-256 digests.

GharWork uses the direct SDK trust model: its frontend handles plaintext and
unlocked device keys. Text uses crypto_box_curve25519xsalsa20poly1305. This is
not the separate standard-room V3 post-quantum protocol and does not claim
forward secrecy. Developer application secrets remain in the GharWork backend.
