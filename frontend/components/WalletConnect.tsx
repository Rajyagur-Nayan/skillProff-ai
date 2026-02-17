"use client";

import { useEffect, useState } from "react";
import { getPeraWalletInstance } from "../utils/pera";
import { PeraWalletConnect } from "@perawallet/connect";

export default function WalletConnect() {
  const [accountAddress, setAccountAddress] = useState<string | null>(null);
  const isConnectedToPeraWallet = !!accountAddress;

  useEffect(() => {
    const peraWallet = getPeraWalletInstance();
    // Reconnect to the session when the component is mounted
    peraWallet.reconnectSession().then((accounts) => {
      // Setup the disconnect event listener
      peraWallet.connector?.on("disconnect", handleDisconnectWalletClick);

      if (accounts.length) {
        setAccountAddress(accounts[0]);
      }
    });
  }, []);

  function handleConnectWalletClick() {
    const peraWallet = getPeraWalletInstance();
    peraWallet
      .connect()
      .then((newAccounts) => {
        // Setup the disconnect event listener
        peraWallet.connector?.on("disconnect", handleDisconnectWalletClick);

        setAccountAddress(newAccounts[0]);
      })
      .catch((error) => {
        // You likely want to handle your error here
        if (error?.data?.type !== "CONNECT_MODAL_CLOSED") {
          console.log(error);
        }
      });
  }

  function handleDisconnectWalletClick() {
    const peraWallet = getPeraWalletInstance();
    peraWallet.disconnect();
    setAccountAddress(null);
  }

  return (
    <button
      onClick={
        isConnectedToPeraWallet
          ? handleDisconnectWalletClick
          : handleConnectWalletClick
      }
      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-300"
    >
      {isConnectedToPeraWallet
        ? `Connected: ${accountAddress.slice(0, 6)}...${accountAddress.slice(
            -4,
          )}`
        : "Connect Pera Wallet"}
    </button>
  );
}
