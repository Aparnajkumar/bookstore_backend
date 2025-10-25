const books = require("../model/bookModel");
const stripe = require('stripe')(process.env.STRIPESECRETKEY);



exports.addBookController = async (req, res) => {
    console.log(`Inside add book controller`);
    const { title, author, publisher, languages, noofpages, isbn, imgurl, category, price, dprice, abstract } = req.body
    console.log(title, author, publisher, languages, noofpages, isbn, imgurl, category, price, dprice, abstract);

    console.log(req.files);
    console.log(req.payload);

    try {
        const existingBook = await books.findOne({ title, userMail: req.payload })
        if (existingBook) {
            res.status(401).json("Book already exists")
        } else {
            const newBook = new books({
                title, author, publisher, languages, noofpages, isbn, imgurl, category, price, dprice, abstract, uploadimages: req.files, userMail: req.payload
            })
            await newBook.save()
            res.status(200).json(newBook)
        }
    } catch (error) {
        res.status(500).json(error)
    }


}

//get home book
exports.homeBookController = async (req, res) => {
    try {
        const allHomeBooks = await books.find().sort({ _id: -1 }).limit(4)
        res.status(200).json(allHomeBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}

//get all book - userside
exports.getAllUsersBookController = async (req, res) => {
    const { search } = req.query
    console.log(search);
    const userMail = req.payload

    try {
        const query = {
            title: {
                $regex: search, $options: "i"
            },
            userMail: {
                $ne: userMail
            }
        }

        const allUsersBooks = await books.find(query)
        res.status(200).json(allUsersBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}


//get a particular book
exports.getABookController = async (req, res) => {
    const { id } = req.params
    console.log(id);

    try {
        const specificBook = await books.findOne({ _id: id })
        res.status(200).json(specificBook)
    } catch (error) {
        res.status(500).json(error)
    }
}

//get all useradded book
exports.getAllUserAddedBookController = async (req, res) => {
    const userMail = req.payload
    try {
        const allUsersBooks = await books.find({ userMail })
        res.status(200).json(allUsersBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}

//get all user brought book
exports.getAllUserBroughtBookController = async (req, res) => {
    const userMail = req.payload
    try {
        const allUserBroughtBooks = await books.find({ broughtBy: userMail })
        res.status(200).json(allUserBroughtBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}

//delete a particularbook
exports.deleteABookController = async (req, res) => {
    const { id } = req.params
    try {
        await books.findByIdAndDelete({ _id: id })
        res.status(200).json("Book Deleted")
    } catch (error) {
        res.status(500).json(error)
    }
}

//--------------admin------------------------

//get all books
exports.getAllBookController = async (req, res) => {
    try {
        const allBooks = await books.find()
        res.status(200).json(allBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}

//approve book
exports.approveBookController = async (req, res) => {
    const { id } = req.params
    try {
        const updateBook = await books.findByIdAndUpdate({ _id: id }, { status: "Approved" }, { new: true })
        res.status(200).json(updateBook)
    } catch (error) {
        res.status(500).json(error)
    }

}

//payment
exports.paymentcontroller = async (req, res) => {
    const email = req.payload
    console.log(email);

    const { bookdetails } = req.body
    console.log(bookdetails);
    try {
        const existingBook = await books.findByIdAndUpdate({ _id: bookdetails._id }, {
            title: bookdetails.title,
            author: bookdetails.author,
            publisher: bookdetails.publisher,
            languages: bookdetails.languages,
            noofpages: bookdetails.noofpages,
            isbn: bookdetails.isbn,
            imgurl: bookdetails.imgurl,
            category: bookdetails.category,
            price: bookdetails.price,
            dprice: bookdetails.dprice,
            abstract: bookdetails.abstract,
            uploadimages: bookdetails.uploadimages,
            userMail: bookdetails.userMail,
            status: "sold",
            broughtBy: email

        }, { new: true })
        console.log(existingBook);

        const line_item = [{
            price_data: {
                currency: "usd",//dollars
                product_data: {
                    name: bookdetails.title,
                    description: `${bookdetails.author}|${bookdetails.publisher}`,
                    images: [bookdetails.imgurl],
                    metadata: {
                        title: bookdetails.title,
                        author: bookdetails.author,
                        publisher: bookdetails.publisher,
                        languages: bookdetails.languages,
                        noofpages: bookdetails.noofpages,
                        isbn: bookdetails.isbn,
                        imgurl: bookdetails.imgurl,
                        category: bookdetails.category,
                        price: `${bookdetails.price}`,
                        dprice: `${bookdetails.dprice}`,
                        abstract: bookdetails.abstract.slice(0, 20),
                        // uploadimages: bookdetails.uploadimages,
                        userMail: bookdetails.userMail,
                        status: "sold",
                        broughtBy: email

                    },
                },
                unit_amount: Math.round(bookdetails.dprice * 100),//cent purchase amount
            },
            quantity: 1
        }]

        //create checkout session for stripe
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: line_item,
            mode: 'payment',
            success_url: `http://localhost:5173/payment-success`,
            cancel_url: `http://localhost:5173/payment-error`
        })
        console.log(session);
        // res.status(200).json({sessionId:session.id})
        res.status(200).json({ sessionURL: session.url })
    } catch (error) {
        res.status(500).json(error)
    }


}