from algosdk import account, mnemonic, transaction
from algosdk.v2client import algod
import os
from dotenv import load_dotenv

load_dotenv()

# User mnemonic
MNEMONIC = os.getenv("ALGORAND_MNEMONIC")
ALGOD_ADDRESS = "https://testnet-api.algonode.cloud"
ALGOD_TOKEN = ""

def create_asa(asset_name, unit_name, url=None, meta_hash=None):
    if not MNEMONIC:
        print("Please set ALGORAND_MNEMONIC in .env")
        return

    # Initialize Client
    client = algod.AlgodClient(ALGOD_TOKEN, ALGOD_ADDRESS)
    
    # Recover Account
    private_key = mnemonic.to_private_key(MNEMONIC)
    sender = account.address_from_private_key(private_key)

    print(f"Creating ASA with account: {sender}")

    # Get Params
    params = client.suggested_params()

    # Create Transaction
    txn = transaction.AssetConfigTxn(
        sender=sender,
        sp=params,
        total=1,
        decimals=0,
        default_frozen=False,
        unit_name=unit_name,
        asset_name=asset_name,
        manager=sender,
        reserve=sender,
        freeze=sender,
        clawback=sender,
        url=url, 
        metadata_hash=meta_hash
    )

    # Sign Transaction
    signed_txn = txn.sign(private_key)
    tx_id = signed_txn.transaction.get_txid()
    
    print(f"Sending transaction {tx_id}...")
    client.send_transaction(signed_txn)
    
    # Wait for Confirmation
    transaction.wait_for_confirmation(client, tx_id, 4)
    
    response = client.pending_transaction_info(tx_id)
    asset_id = response['asset-index']
    print(f"ASA Created! Asset ID: {asset_id}")
    return asset_id

if __name__ == "__main__":
    # Example usage for distinct CLI run
    import sys
    name = "SkillProof Identity"
    unit = "SPID"
    if len(sys.argv) > 1:
        name = sys.argv[1]
    if len(sys.argv) > 2:
        unit = sys.argv[2]
        
    create_asa(name, unit)
