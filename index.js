const express  =  require("express")
const {connectToMongoDb} = require("./connect");
const {checkForAuthentication,restrictTo} = require('./middlewares/auth')
const URL = require('./models/url');
const cookieParser = require('cookie-parser');

const urlRoute = require('./routes/url');
const staticRoute = require("./routes/staticRouter");
const userRoute = require('./routes/user');

const path = require("path");
const app = express();
const PORT = 8001;

connectToMongoDb("mongodb://localhost:27017/short-url")
.then(()=> console.log("MongoDb connected"))

app.set("view engine","ejs");
app.set("views",path.resolve("./views"));

app.use(express.json())
app.use(express.urlencoded({extended:false}))
app.use(cookieParser());
app.use(checkForAuthentication)


app.use("/url",restrictTo(["NORMAL"]),urlRoute)
app.use("/user",userRoute)
app.use("/",staticRoute)

// app.get("/test",async(req,res)=>{
//     const allUrls = await URL.find({})
//      return res.render('home',{
//         urls:allUrls,
//      })
//     // return res.end(`
//     //     <html>
//     //     <head></head>
//     //         <body>
//     //             <ol>
//     //             ${allUrls.map(url => `<li>${url.shortId} - ${url.redirectURL} - ${url.visitHistory.length}</li>`).join("")}
//     //             </ol>
//     //         </body>
//     //     </html>
//     //     `)
// })

app.get('/url/:shortId',async(req,res)=>{
    const shortId = req.params.shortId;
    const entry = await URL.findOneAndUpdate({
        shortId,
    },
    {$push:{
        visitHistory:{
           timestamp:Date.now(),
        },
    }})
    res.redirect(entry.redirectURL);
})
app.listen(PORT,()=> console.log(`Server started at Port: ${PORT}`));
