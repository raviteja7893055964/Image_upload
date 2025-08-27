const express = require('express')
const mongoose = require("mongoose")
const multer =require("multer")

const app = express();


// connecting todatabase start
mongoose.connect('mongodb://localhost:27017/crud')
.then(()=>{
    console.log(`database connected !!!`);
    
})
.catch((e)=>{
    console.error('error while connecting with database', e);
    
})
// connecting todatabase end

// schema start
const ImageSchema = mongoose.Schema({
    fileName: String,
    data: Buffer,
    contentType: String
})
const ImageModel = mongoose.model("Image", ImageSchema);
// schema end


// creating multer storage and upload middleware start
const storage = multer.memoryStorage();
const upload = multer({storage: storage})
app.get('/get', (req, res)=>{
    res.send('getroute working')
})

app.post("/upload", upload.single('image'), async(req, res)=>{
    try {
        const newImage = new ImageModel({
        fileName: req.file.originalname,
        data: req.file.buffer,
        contentType: req.file.mimetype
    })
    await newImage.save();
    res.send("image saved successfully ✔️")
    } catch (err) {
        res.status(500).send(err.message)
    }
    
})

app.post("/upload_multiplefiles", upload.array('images', 10), async(req, res)=>{
    try {
        const newImages = req.files.map(file=>({
        fileName: file.originalname,
        data: file.buffer,
        contentType: file.mimetype
    }))
    await ImageModel.insertMany(newImages);
    res.send("images saved successfully ✔️")
    } catch (err) {
        res.status(500).send(err.message)
    }
    
})

app.get('/upload/:filename', async(req, res)=>{
try {
    const img = await ImageModel.findOne({fileName: req.params.filename})
    if(!img){
        return res.status(404).send('image not found in database!!!')
    }
    else{
        res.contentType(img.contentType)
        res.send(img.data)
    }
} catch (err) {
    res.status(404).send(err.message)
}
})
// creating multer storage and upload middleware end

const PORT = 3000;
app.listen(PORT, ()=>{
    console.log(`server running on port ${PORT}`);
    
})