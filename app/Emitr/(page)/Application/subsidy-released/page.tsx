"use client";

import React, { useEffect, useState } from "react";
import { baseapi } from "@/app/constants/api";
import Pagination from "@/app/component/Pagination";
import PmTablePending from "@/app/component/Emitr/Table/PmTablepending";
import { Sun } from "lucide-react";
export default function Page() {
    const [total, setTotal] = useState(0);

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const fetchApplications = async (page = 1) => {
    const userData = localStorage.getItem("user");

    if (!userData) return;

    const user = JSON.parse(userData);

    const response = await baseapi(
      `/api/pmSuryaGhar/getlist/list?user_id=${user.id}&page=${page}&limit=10&status=Subsidy Released`
    );

    const data = await response.json();

    if (data.success) {
      setApplications(data.data);
      
      setTotal(
        Number(data.pagination?.totalRecords || 0)
      );
      setTotalPages(data.pagination.totalPages);
      setCurrentPage(data.pagination.currentPage);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchApplications(1);
  }, []);
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className=""> 
     <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Sun
              size={20}
              className="text-orange-500"
            />

            PM Surya Ghar Applications
          </h2>

          
        </div>

        <div className="rounded-lg bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700">
          Total Applications: {total}
        </div>
      </div>
      <PmTablePending data={applications}/>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => fetchApplications(page)}
      />
    </div>
  );
}