"use client";

import { useEffect, useState } from "react";
import api from "./api";
import toast from "react-hot-toast";
import {
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  Edit,
  PlusCircle,
  Trash,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

type Transaction = {
  id: string;
  text: string;
  amount: number;
  created_at: string;
};

export default function Home() {
  const [transaction, setTransaction] = useState<Transaction[]>([]);
  const [text, setText] = useState<string>("");
  const [amount, setAmount] = useState<number | "">("");
  const [loading , setLoading] = useState<boolean>(false)

  const getTransactions = async () => {
    try {
      const res = await api.get<Transaction[]>("transactions/");
      setTransaction(res.data);
      toast.success("Transactions fetched successfully");
    } catch (error) {
      toast.error("an error occured while fetching the transactions");
    }
  };
  const DeleteTransactions = async (id: string) => {
    try {
      await api.delete(`transactions/${id}/`);
      getTransactions();
      toast.success("Transaction deleted successfully");
    } catch (error) {
      toast.error("error deleting the transactions");
    }
  };
  const AddTransactions = async () => {
    if (!text || amount == "" || isNaN(Number(amount))) {
      toast.error("please fill the differents inputs");
      return
    }
    setLoading(true)
    try {
      const res = await api.post<Transaction>(`transactions/`,{
        text,
        amount : Number(amount)
      })
      getTransactions();
      const modal =
        (
          document.getElementById("my_modal_3") as HTMLDialogElement
        )
        if (modal) {
          modal.close()
        }
      
      toast.success("Transaction created successfully");
      setText("")
      setAmount("")
    } catch (error) {
      toast.error("Error while creating the transaction");
    } finally{
      setLoading(false)
    }
  };
  useEffect(() => {
    getTransactions();
  }, []);
  const amounts = transaction.map((t) => Number(t.amount) || 0);
  const balances = amounts.reduce((acc, item) => acc + item, 0) || 0;

  const income =
    amounts.filter((a) => a > 0).reduce((acc, item) => acc + item, 0) || 0;
  const expense =
    amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0) || 0;

  const ratio =
    income > 0 ? Math.min((Math.abs(expense) / income) * 100, 100) : 0;

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  return (
    <div className="w-2/3 flex flex-col gap-4">
      <div className="flex justify-between rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
        <div className="flex flex-col gap-1">
          <div className="badge badge-soft">
            <Wallet className="w-4 h-4" />
            votre solde
          </div>
          <div className="stat-value">{balances.toFixed(2)} $</div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="badge badge-soft badge-success">
            <ArrowUpCircle className="w-4 h-4" />
            votre revenue
          </div>
          <div className="stat-value">{income.toFixed(2)} $</div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="badge badge-soft badge-error">
            <ArrowDownCircle className="w-4 h-4" />
            Depenses
          </div>
          <div className="stat-value">{expense.toFixed(2)} $</div>
        </div>
      </div>
      <div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
        <div className="flex justify-between items-center mb-1">
          <div className="badge badge-soft badge-warning gap-1">
            <Activity className="w-4 h-4" />
            Depenses Vs revenues
          </div>
          <div>{ratio.toFixed(0)}%</div>
        </div>
        <progress
          className="progress progress-warning w-full"
          value={ratio}
          max={100}
        ></progress>
      </div>
      {/* You can open the modal using document.getElementById('ID').showModal() method */}
      <button
        className="btn btn-warning"
        onClick={() =>
          (
            document.getElementById("my_modal_3") as HTMLDialogElement
          ).showModal()
        }
      >
        <PlusCircle className="h-4 w-4" />
        Add a transaction
      </button>

      <div className="overflow-x-auto rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5">
        <table className="table">
          {/* head */}
          <thead>
            <tr>
              <th>#</th>
              <th>Description</th>
              <th>Montant</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {/* row 1 */}
            {transaction.map((t, index) => (
              <tr key={t.id}>
                <th>{index + 1}</th>
                <td>{t.text}</td>
                <td className="font-semibold flex gap-2">
                  {t.amount > 0 ? (
                    <TrendingUp className="text-success w-6 h-6" />
                  ) : (
                    <TrendingDown className="text-error w-6 h-6" />
                  )}
                  {t.amount > 0 ? `+${t.amount}` : `${t.amount}`}
                </td>
                <td>{formatDate(t.created_at)}</td>
                <td className="flex gap-2">
                  <button
                    className="btn btn-sm btn-error btn-soft"
                    title="Supprimer"
                    onClick={() => DeleteTransactions(t.id)}
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                  <button
                    className="btn btn-sm btn-warning btn-soft"
                    title="Modifier"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}

            {/* row 2 */}
          </tbody>
        </table>
        <dialog id="my_modal_3" className="modal backdrop-blur">
          <div className="modal-box border-2 border-warning/10 border-dashed">
            <form method="dialog">
              {/* if there is a button in form, it will close the modal */}
              <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                ✕
              </button>
            </form>
            <h3 className="font-bold text-lg">add a transaction</h3>
            <div className="flex flex-col gap-4 mt-4">
              <div className="flex flex-col gap-2">
                <label className="label">Text</label>
                <input
                  type="text"
                  name="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter a text..."
                  className="w-full input"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="label">Amount (negatif - expense , positif - income)</label>
                <input
                  type="number"
                  name="amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder="Enter an amount..."
                  className="w-full input"
                />
              </div>
              <button className="w-full btn btn-warning"
              onClick={AddTransactions}
              disabled ={loading}>
                <PlusCircle className="w-4 h-4"/>
                submit
              </button>
            </div>
          </div>
        </dialog>
      </div>
    </div>
  );
}
