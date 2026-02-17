import { PeraWalletConnect } from "@perawallet/connect";

let peraWallet: PeraWalletConnect | null = null;

export function getPeraWalletInstance(): PeraWalletConnect {
  if (!peraWallet) {
    peraWallet = new PeraWalletConnect({
      chainId: 416002, // TestNet
      shouldShowSignTxnToast: true,
    });
  }
  return peraWallet;
}
