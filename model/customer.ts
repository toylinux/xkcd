export class Customer{
    balance: Number;
    name: String;
    
    constructor(name : String, balance : Number){
        this.name = name;
        this.balance = balance;
    }

    toString() : String{
        return `Name: ${this.name}, Balance: ${this.balance}`;
    }
}