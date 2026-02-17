from algosdk import account, mnemonic, transaction
from algosdk.v2client import algod
import base64
import os
from dotenv import load_dotenv

load_dotenv()

# User mnemonic
MNEMONIC = os.getenv("ALGORAND_MNEMONIC")
ALGOD_ADDRESS = "https://testnet-api.algonode.cloud"
ALGOD_TOKEN = ""

def compile_program(client, source_code):
    compile_response = client.compile(source_code)
    return base64.b64decode(compile_response['result'])

def deploy():
    if not MNEMONIC:
        print("Please set ALGORAND_MNEMONIC in .env")
        return

    # Initialize Client
    client = algod.AlgodClient(ALGOD_TOKEN, ALGOD_ADDRESS)
    
    # Recover Account
    private_key = mnemonic.to_private_key(MNEMONIC)
    sender = account.address_from_private_key(private_key)

    print(f"Deploying with account: {sender}")

    # Read TEAL files
    with open("approval.teal", "r") as f:
        approval_source = f.read()
    with open("clear.teal", "r") as f:
        clear_source = f.read()

    # Compile
    approval_program = compile_program(client, approval_source)
    clear_program = compile_program(client, clear_source)

    # Define State Schema
    # Local State: resume_hash (bytes), skill_score (int), timestamp (int)
    # Total local ints = 2, local bytes = 1
    local_schema = transaction.StateSchema(num_uints=2, num_byte_slices=1)
    
    # Global State: None for now
    global_schema = transaction.StateSchema(num_uints=0, num_byte_slices=0)

    # Get Suggested Params
    sp = client.suggested_params()

    # Create Transaction
    txn = transaction.ApplicationCreateTxn(
        sender,
        sp,
        transaction.OnComplete.NoOpOC,
        approval_program,
        clear_program,
        global_schema,
        local_schema
    )

    # Sign Transaction
    signed_txn = txn.sign(private_key)
    tx_id = signed_txn.transaction.get_txid()
    
    print(f"Sending transaction {tx_id}...")
    client.send_transaction(signed_txn)
    
    # Wait for Confirmation
    transaction.wait_for_confirmation(client, tx_id, 4)
    
    # Get App ID
    response = client.pending_transaction_info(tx_id)
    app_id = response['application-index']
    print(f"Smart Contract Deployed! App ID: {app_id}")
    return app_id

if __name__ == "__main__":
    deploy()
