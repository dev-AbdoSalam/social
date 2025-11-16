import mongoose from "mongoose"

export const connectionDB = async () => {
    return await mongoose.connect(process.env.DB_URI).then(res => {
        console.log("connection success");
    }).catch(err => {
        console.log("fail to connect", err);
    })
}