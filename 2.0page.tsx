"use client";

import { useState, useRef, useEffect } from 'react';
import { Customer } from './model/customer.ts';

export default function Home() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const balanceRef = useRef<HTMLInputElement>(null);

  
  useEffect(() => {
    const savedCustomers = localStorage.getItem('customers');
    if (savedCustomers){
      // Add code here to deserialize (parse) the JSON string.
      // Add code here to map the array of plain JavaScript objects to an array of Customers.
      // Add code here to call setCustomers with the array of Customers.
    }
  }, []);
  

  // You do not need to modify this code.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = nameRef.current?.value;
    const balance = balanceRef.current?.value;

    if (name && balance && !isNaN(parseFloat(balance))) {
      const newCustomer = new Customer(name, parseFloat(balance));
      const newCustomerArr = [...customers, newCustomer]
      setCustomers(newCustomerArr);

      // You don't need to modify this, but notice this is the code that saves our Customer array into localStorage
      const jsonString = JSON.stringify(newCustomerArr);
      localStorage.setItem("customers", jsonString);
      
      if (nameRef.current) nameRef.current.value = '';
      if (balanceRef.current) balanceRef.current.value = '';
    }
  };

  // You do not need to modify this code.
  return (
    <div >
      <h1>Create Customer</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          ref={nameRef}
          required
        />
        <input
          type="number"
          placeholder="Balance"
          ref={balanceRef}
          required
        />
        <button type="submit">Add Customer</button>
      </form>
      <br />
      <h2>Customer List</h2>
      <ul>
        {customers.map((customer, index) => (
          <li key={index}>
            {customer.toString()} 
            <br/> 
          </li>
        ))}
      </ul>
    </div>
  );
}