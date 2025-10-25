//import express
const express=require("express")

const { registerController, loginController, getAllUserController, updateProfileController, googleloginController } = require("./controller/userController")
const { addBookController, homeBookController, getAllUsersBookController, getABookController, getAllUserAddedBookController, getAllUserBroughtBookController, deleteABookController, getAllBookController, approveBookController, paymentcontroller } = require("./controller/bookController")
const jwtMiddleware=require(`./middleware/jwtMiddleware`)
const multerConfig=require(`./middleware/multerMiddleware`)
const { addJobController, getAllJobController, deleteAJobController } = require("./controller/jobController")
const { addApplicationController,  getAllApplicationController } = require("./controller/applicationController")
const pdfmulterConfig = require("./middleware/pdfMulterMiddleware")
const adminjwtMiddleware = require("./middleware/adminjwtMiddleware")


// const userController=require("./controller/userController")

//instance
const routes=new express.Router()

//path to register a user
// routes.post("/register",userController.registerController)
 routes.post("/register",registerController)


 //login
 routes.post("/login",loginController)

 //google authentication login
routes.post("/google-login",googleloginController)

 //get home books-4books
 routes.get("/home-books",homeBookController)

 //............user...........................
routes.post("/add-book",jwtMiddleware,multerConfig.array("uploadimages",3),addBookController)

//get all book-user
routes.get("/all-users-books",jwtMiddleware,getAllUsersBookController)

//get a specific book
routes.get("/viewbook/:id",getABookController)

//path to get all user added book
routes.get("/all-user-added-books",jwtMiddleware,getAllUserAddedBookController)

//path to get all user brought book
routes.get("/all-user-brought-books",jwtMiddleware,getAllUserBroughtBookController)

//delete a book
routes.delete("/delete-book/:id",deleteABookController)

//path to add job application
routes.post("/add-application",jwtMiddleware,pdfmulterConfig.single("resume"),addApplicationController)

//payment
routes.put("/make-payment",jwtMiddleware,paymentcontroller)

//..............admin.................
//get all books
routes.get("/all-books",getAllBookController)

//approve book
routes.put("/approve-book/:id",approveBookController)

//get all users
routes.get("/all-users",getAllUserController)

//add job
routes.post("/add-job",adminjwtMiddleware,addJobController)

//get all jobs
routes.get("/all-jobs",getAllJobController)

//delete a job
routes.delete("/delete-job/:id",deleteAJobController)

//get all applicant
routes.get("/all-application",getAllApplicationController)

//update profile
routes.put("/edit-profile",jwtMiddleware,multerConfig.single("profile"),updateProfileController)



 //export
 module.exports=routes
