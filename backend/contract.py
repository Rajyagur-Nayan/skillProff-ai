from pyteal import *

def approval_program():
    # Local State Keys
    resume_hash_key = Bytes("resume_hash")
    skill_score_key = Bytes("skill_score")
    timestamp_key = Bytes("timestamp")

    # Operations
    handle_creation = Return(Int(1))
    
    handle_optin = Seq(
        App.localPut(Int(0), resume_hash_key, Bytes("")),
        App.localPut(Int(0), skill_score_key, Int(0)),
        App.localPut(Int(0), timestamp_key, Int(0)),
        Return(Int(1))
    )

    handle_closeout = Return(Int(1))
    handle_update = Return(Int(0)) # Disallow updates for hackathon simplicity
    handle_delete = Return(Int(0)) # Disallow deletion

    # Store Data: args[0] = "store", args[1] = resume_hash, args[2] = skill_score
    store_data = Seq(
        Assert(Txn.application_args.length() == Int(3)),
        App.localPut(Int(0), resume_hash_key, Txn.application_args[1]),
        App.localPut(Int(0), skill_score_key, Btoi(Txn.application_args[2])),
        App.localPut(Int(0), timestamp_key, Global.latest_timestamp()),
        Return(Int(1))
    )

    handle_noop = Cond(
        [Txn.application_args[0] == Bytes("store"), store_data],
        [Int(1), Return(Int(1))] # Default allow for basic calls if needed
    )

    program = Cond(
        [Txn.application_id() == Int(0), handle_creation],
        [Txn.on_completion() == OnComplete.OptIn, handle_optin],
        [Txn.on_completion() == OnComplete.CloseOut, handle_closeout],
        [Txn.on_completion() == OnComplete.UpdateApplication, handle_update],
        [Txn.on_completion() == OnComplete.DeleteApplication, handle_delete],
        [Txn.on_completion() == OnComplete.NoOp, handle_noop]
    )

    return compileTeal(program, Mode.Application, version=6)

def clear_state_program():
    return compileTeal(Return(Int(1)), Mode.Application, version=6)

if __name__ == "__main__":
    with open("approval.teal", "w") as f:
        f.write(approval_program())
    with open("clear.teal", "w") as f:
        f.write(clear_state_program())
