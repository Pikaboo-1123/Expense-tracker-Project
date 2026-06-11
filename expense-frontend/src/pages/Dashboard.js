import { useEffect, useState } from "react";

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");

  const [summary, setSummary] = useState({
  income: 0,
  expense: 0,
  balance: 0,
  categories: {},
});

  const API_URL = "http://localhost:5000/api/expenses";
const SUMMARY_URL = "http://localhost:5000/api/summary";

  const token = localStorage.getItem("token");

  useEffect(() => {
  fetchExpenses();
  fetchSummary();
}, []);

  // Fetch Expenses
  const fetchExpenses = async () => {
    try {
      const res = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
       

      const data = await res.json();

      console.log(data);

      if (Array.isArray(data)) {
        setExpenses(data);
      } else if (data.expenses && Array.isArray(data.expenses)) {
        setExpenses(data.expenses);
      } else {
        setExpenses([]);
      }
    } catch (error) {
      console.log("Fetch Error:", error);
      setExpenses([]);
    }
  };
  //fetch summary
  const fetchSummary = async () => {
  try {
    const res = await fetch(SUMMARY_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setSummary(data);

  } catch (error) {
    console.log("Summary Error:", error);
  }
};

  // Add Expense
  const addExpense = async () => {
    if (!title || !amount || !category) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          category,
        }),
      });

      const data = await res.json();

      console.log(data);

      setExpenses([...expenses, data]);

fetchSummary();

setTitle("");
setAmount("");
setCategory("");
    } catch (error) {
      console.log("Add Error:", error);
    }
  };

  // Delete Expense
  const deleteExpense = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: token,
        },
      });

      setExpenses(
        expenses.filter((expense) => expense._id !== id)
      );
      fetchSummary();

    } catch (error) {
      console.log("Delete Error:", error);
    }
  };

  // Total Calculation
  const total = Array.isArray(expenses)
    ? expenses.reduce(
        (acc, expense) =>
          acc + (Number(expense.amount) || 0),
        0
      )
    : 0;

  return (
    
  <div className="min-h-screen bg-slate-100 p-8">
    <div className="max-w-5xl mx-auto">
    
      {/* Analytics Cards */}
      <div className="grid md:grid-cols-4 gap-4 mt-8">

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500 text-sm">Income</h3>
          <p className="text-3xl font-bold text-green-600">
            ₹{summary.income}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500 text-sm">Expenses</h3>
          <p className="text-3xl font-bold text-red-600">
            ₹{summary.expense}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500 text-sm">Balance</h3>
          <p className="text-3xl font-bold text-blue-600">
            ₹{summary.balance}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-gray-500 text-sm">Transactions</h3>
          <p className="text-3xl font-bold text-purple-600">
            {expenses.length}
          </p>
        </div>

      </div>

      {/* Add Expense Form */}
      <div className="bg-white rounded-3xl shadow-lg p-6 mt-8">
        <h2 className="text-2xl font-bold mb-6">
          Add Expense
        </h2>
        <div className="grid md:grid-cols-4 gap-4">

              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />

              <input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />

              <input
                type="text"
                placeholder="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />

              <button
                onClick={addExpense}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-3 font-semibold transition"
              >
                Add Expense
              </button>

            </div>
        </div>

        {/* Expense List */}
        <div className="mt-8 grid gap-4">

          {expenses.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl shadow text-center text-gray-500">
              No expenses added yet
            </div>
          ) : (
            expenses.map((expense) => (
              <div
                key={expense._id}
                className="bg-white rounded-2xl shadow-md p-5 flex items-center justify-between hover:shadow-xl transition"
              >

                <div>
                  <h3 className="text-xl font-bold">
                    {expense.title}
                  </h3>

                  <div className="flex gap-3 mt-2 text-sm text-gray-500">
                    <span>{expense.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-5">

                  <p className="text-2xl font-bold text-red-500">
                    ₹{expense.amount}
                  </p>

                  <button
                    onClick={() =>
                      deleteExpense(expense._id)
                    }
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition"
                  >
                    Delete
                  </button>

                </div>
              </div>
            ))
          )}

        </div>
      </div>
    </div>
  );
}