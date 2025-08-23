const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt =  require("jsonwebtoken")
require("dotenv").config()

const Signup = async(req, res) => {
    try {
        const { name, email, password, isAdmin } = req.body
        const role = isAdmin ? "admin" : "user";
        const userExist = await User.findOne({email})

        if(userExist) {
            return res.status(400).json ({
                message: "User Already Exist, Try with different email"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        })

        return res.status(200).json({
            message: "User created successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        })

    } catch (error) {
        console.log(error)
        return res.status(400).json({
            message: "Error creating user"
        })
    }
}

const Login = async(req, res) => {
    try {
        const { email, password } = req.body
        
        const user = await User.findOne({ email })

        if(!user) {
            return res.status(400).json({
                message: "User not found"
            })
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password)

        if(!isPasswordCorrect) {
            return res.status(401).json({
                message: "Incorrect password"
            })
        }

        const token = jwt.sign(
            { id: user._id, role: user.role},
            process.env.JWT_SECRET,
            { expiresIn: '7d'}
        )

        return res.status(200).json({
            message: "User logged in successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
        
    } catch (error) {
        console.log(error)
        res.status(400).json({
            message: "Error logging in"
        })
    }
}



module.exports = { Signup, Login }