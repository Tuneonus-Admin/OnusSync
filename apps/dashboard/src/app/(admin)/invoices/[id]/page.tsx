"use client";

import { useParams } from "next/navigation";
import InvoiceEditor from "@/features/invoices/InvoiceEditor";

export default function EditInvoicePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return <p className="error-box">Invalid invoice.</p>;
  return <InvoiceEditor id={id} />;
}
