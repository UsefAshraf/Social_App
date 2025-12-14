export const errorHandler = (api) => {
    return (req,res,next)=>{
        api(req,res,next).catch(
            (error) => {
                console.log(`error in ${req.url} from error handler middleware`,error);
                return next(new Error(error.message,{cause:error.cause}))
            } 
        )
    }
}