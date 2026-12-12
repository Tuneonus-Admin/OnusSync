"use client";

import { useParams } from "next/navigation";
import RoleEditor from "@/features/careers/RoleEditor";

export default function EditRolePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return <p className="error-box">Invalid role.</p>;
  return <RoleEditor id={id} />;
}
