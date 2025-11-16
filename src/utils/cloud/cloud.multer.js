import multer from "multer"

export const fileValidation={
    image:["image/png","image/jpeg"],
    file:["apllication/pdf"]
}

export const uploadFileCloud=(fileValidations=[])=>{
    const storage=multer.diskStorage({})
    function fileFilter(req,file,cb){
        if(fileValidations.includes(file.mimetype)){
            cb(null,true)
        }else{
            cb("in-valid file format",false)
        }
    }
    return multer({dest:"tempPath",fileFilter,storage})
}