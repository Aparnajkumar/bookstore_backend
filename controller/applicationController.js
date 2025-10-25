const applications = require("../model/applicationModel")

//add application
exports.addApplicationController = async (req, res) => {
    const { jobTitle, fullname, qualificaion, email, phone, coverletter } = req.body
    const resume = req.file.filename
    console.log(jobTitle, fullname, qualificaion, email, phone, coverletter, resume);
    try {
        const existingApplication = await applications.findOne({ jobTitle, email })
        if (existingApplication) {
            res.status(406).json("Already applied")
        } else {
            const newApplication = new applications({
                jobTitle, fullname, qualificaion, email, phone, coverletter, resume
            })
            await newApplication.save()
            res.status(200).json(newApplication)
        }
    } catch (error) {
        res.status(500).json(error)
    }

}

exports.getAllApplicationController=async(req,res)=>{
    try {
        const allapplication=await applications.find()
        res.status(200).json(allapplication)
    } catch (error) {
        res.status(500).json(error)
    }
}