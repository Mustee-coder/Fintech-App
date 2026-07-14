import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const PAYSTACK = process.env.PAYSTACK_SECRET_KEY;

console.log("PAYSTACK KEY:", PAYSTACK); // temporary test

console.log("SMTP_USER:", process.env.SMTP_USER);
console.log("SMTP_PASS:", process.env.SMTP_PASS);


let accountNumber;
  let exists = true;

  while (exists) {
    accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    }
    
    
    
    console.log(accountNumber)