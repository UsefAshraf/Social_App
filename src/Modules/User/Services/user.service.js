import { cloudinary } from "../../../config/cloudinary.config.js";
import { User } from "../../../DB/models/user.model.js";

export const uploadProfilePicture = async (req, res) => {
  const { _id } = req.loggedInUser;
  const { file } = req;
  console.log(file);
  if (!file) return res.status(400).json({ message: "no files" });

  const url = `${req.protocol}://${req.headers.host}/${file.path}`;
  const user = await User.findByIdAndUpdate(
    _id,
    { profilePicture: url },
    { new: true }
  );

  return res.status(200).json({
    success: true,
    message: "Profile picture uploaded successfully",
    user,
  });
};

export const uploadCoverPicture = async (req, res) => {
  const { _id } = req.loggedInUser;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }

  const urls = files.map((file) => {
    const normalized = file.path.replace(/\\/g, "/");
    //remove any spaces
    const normalizedNoSpace = normalized.replace(/\s/g, "");
    return `${req.protocol}://${req.get("host")}/${normalized}`;
  });

  const user = await User.findByIdAndUpdate(
    _id,
    { coverPictures: urls },
    { new: true }
  );

  return res.status(200).json({
    success: true,
    message: "Cover pictures uploaded successfully",
    user,
  });
};

export const uploadProfilePictureCloud = async (req, res) => {
  const { _id } = req.loggedInUser;
  const { file } = req;
  console.log(file);
  if (!file) return res.status(400).json({ message: "no files" });

  // const url = `${req.protocol}://${req.headers.host}/${file.path}`;
  const data = await cloudinary().uploader.upload(file.path, {
    folder: `${process.env.CLOUDINARY_FOLDER}/profile`,
    // use_filename: true,
    // unique_filename: false,
  });
  const user = await User.findByIdAndUpdate(
    _id,
    {
      profilePicture: {
        secure_url: data.secure_url,
        public_id: data.public_id,
      },
    },
    { new: true }
  );

  return res.status(200).json({
    success: true,
    message: "Profile picture uploaded successfully",
    user,
  });
};



export const uploadCoverPictureCloud = async(req,res)=>{
    const {_id} = req.loggedInUser;
    const {files} = req
    if(!files.length){
        return res.status(400).json({message:"no files uploaded"})
    }

    const Images=[]
    for(const file of files){
        const {secure_url,public_id} = await cloudinary().uploader.upload(file.path,{
            folder:`${process.env.CLOUDINARY_FOLDER}/Users/Covers`,
        })
        Images.push({secure_url,public_id})
    }
    const user = await User.findByIdAndUpdate(_id,{coverPictures:Images},{new:true})

    res.status(200).json({message:'cover picture uploaded successfully',user})
}