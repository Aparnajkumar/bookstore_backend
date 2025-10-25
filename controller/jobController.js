//addjob
const jobs = require("../model/jobModel")

exports.addJobController = async (req, res) => {
    const { jobTitle, jobLocation, jobType, salary, qualification, experience, description } = req.body
    console.log(jobTitle, jobLocation, jobType, salary, qualification, experience, description);
    try {

        const existingJob = await jobs.findOne({ jobTitle, jobLocation })
        if (existingJob) {
            res.status(401).json(`Job already added`)
        } else {
            const newJob = new jobs({
                jobTitle, jobLocation, jobType, salary, qualification, experience, description
            })
            await newJob.save()
            res.status(200).json(newJob)
        }
    } catch (error) {
        res.status(500).json(error)
    }

}

//get all job details
exports.getAllJobController=async(req,res)=>{
    const {search}=req.query//for search button
    console.log(search);//for search button
    
    try {
        const allJobs=await jobs.find({
            jobTitle:{
            $regex:search,$options:"i"
        }
        })
        
        res.status(200).json(allJobs)
    } catch (error) {
        res.status(500).json(error)
    }
}

//delete a particular job
exports.deleteAJobController=async(req,res)=>{
    const {id}=req.params
    try {
      await jobs.findByIdAndDelete({_id:id})
      res.status(200).json("Job Deleted")  
    } catch (error) {
        res.status(500).json(error)
    }
}