from algosdk import account, mnemonic

def generate_algorand_account():
    # 1. Generate a new private key and address
    private_key, address = account.generate_account()
    
    # 2. Convert private key to 25-word mnemonic
    passphrase = mnemonic.from_private_key(private_key)
    
    print("=" * 30)
    print("NEW ALGORAND ACCOUNT GENERATED")
    print("=" * 30)
    print(f"Address:  {address}")
    print(f"Mnemonic: {passphrase}")
    print("=" * 30)
    print("\nNext Steps:")
    print(f"1. Go to https://bank.testnet.algorand.network/")
    print(f"2. Paste address: {address}")
    print(f"3. Verify captcha and click Dispense")
    print(f"4. Add the Mnemonic to your backend/.env file as ALGORAND_MNEMONIC")

if __name__ == "__main__":
    generate_algorand_account()
