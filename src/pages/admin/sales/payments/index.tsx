import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  PaymentDto,
  GetPaymentForViewDto,
  PaymentsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditPaymentModal from "./components/CreateOrEditPaymentModal";
import ViewPaymentModal from "./components/ViewPaymentModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const PaymentsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const paymentsService = useServiceProxy(PaymentsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [methodFilter, setMethodFilter] = useState<number>(-1);
  const [minAmountFilter, setMinAmountFilter] = useState<number | undefined>(undefined);
  const [maxAmountFilter, setMaxAmountFilter] = useState<number | undefined>(undefined);

    const [saleReceiptNoFilter, setSaleReceiptNoFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingPayment, setViewingPayment] = useState<GetPaymentForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return paymentsService.getAll(
        filterText,
        methodFilter, maxAmountFilter, minAmountFilter, saleReceiptNoFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, methodFilter, minAmountFilter, maxAmountFilter, saleReceiptNoFilter, paymentsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetPaymentForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deletePayment = (record: GetPaymentForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("PaymentDeleteWarningMessage"),
      onOk: async () => {
        await paymentsService.delete(record.payment.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await paymentsService.getPaymentExcelColumnsToExcel();
    const result = await paymentsService.getPaymentsToExcel(
      filterText,
      columns,
      methodFilter, maxAmountFilter, minAmountFilter, saleReceiptNoFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetPaymentForViewDto) => {
    const items: {
      key: string;
      label: string;
      onClick: () => void;
      danger?: boolean;
    }[] = [];

        items.push({
      key: "view",
      label: L("View")!,
      onClick: () => {
        setViewingPayment(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Payments.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingPaymentId(record.payment.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Payments.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deletePayment(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetPaymentForViewDto> = [
    
    {
      title: L("Actions"),
      key: "actions",
      width: 130,
      render: (_, record) => {
        const items = getMenuItems(record);
        if (items.length === 0) return null;

        return (
          <Dropdown menu={{ items }} trigger={["click"]} placement="bottomLeft">
            <button
              type="button"
              className="btn btn-primary btn-sm dropdown-toggle d-flex align-items-center"
            >
              <i className="fa fa-cog"></i>
              <span className="ms-2">{L("Actions")}</span>
              <span className="caret ms-1"></span>
            </button>
          </Dropdown>
        );
      },
    },
        {
      title: L("Method"),
      dataIndex: ["payment", "method"],
      key: "method",
      sorter: true,
      render: (value: number) => value,
    },
    {
      title: L("Amount"),
      dataIndex: ["payment", "amount"],
      key: "amount",
      sorter: true,
    },

        {
      title: L("ReceiptNo") + " (" + L("Sale") + ")",
      dataIndex: "saleReceiptNo",
      key: "saleReceiptNo",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("Payments")}
        description={L("PaymentsHeaderInfo")}
        actions={
          <div className="d-flex gap-2">
            <button
                  type="button"
                  className="btn btn-outline btn-outline-success btn-active-light-success"
                  onClick={() => exportToExcel()}
                >
                  <i className="far fa-file-excel btn-md-icon"></i>
                  <span className="d-none d-md-inline-block ms-2">
                    {L("ExportToExcel")}
                  </span>
                </button>
            {isGranted("Pages.Payments.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingPaymentId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewPayment")}
                </span>
              </button>
            )}
          </div>
        }
      />

      <div className={containerClass}>
        <div className="card">
          <div className="card-body">
            <div className="row align-items-center mb-4">
              <div className="col-xl-12">
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={L("SearchWithThreeDot")}
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => fetchData()}
                  >
                    <i className="flaticon-search-1"></i>
                  </button>
                </div>
              </div>
            </div>

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Method")}</label>
                  <select
                    className="form-select"
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                                        <option value={0}>{L("Cash")}</option>

                    <option value={1}>{L("Card")}</option>

                    <option value={2}>{L("Upi")}</option>


                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Amount")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minAmountFilter ?? ""}
                      onChange={(e) => setMinAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxAmountFilter ?? ""}
                      onChange={(e) => setMaxAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>

                                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Sale")}) {L("ReceiptNo")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={saleReceiptNoFilter}
                    onChange={(e) => setSaleReceiptNoFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>

              </div>
            )}

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                <div className="col-sm-12 text-end">
                  <button
                    className="btn btn-primary"
                    onClick={() => fetchData()}
                    type="button"
                  >
                    <i className="fa fa-sync btn-md-icon"></i>
                    <span className="d-none d-md-inline-block ms-2">
                      {L("Refresh")}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="row mb-4">
              <div className="col-sm-12">
                <span
                  className="clickable-item text-muted"
                  style={{ cursor: "pointer" }}
                  onClick={() => setAdvancedFiltersAreShown(!advancedFiltersAreShown)}
                >
                  <i className={`fa ${advancedFiltersAreShown ? "fa-angle-up" : "fa-angle-down"}`}></i>{" "}
                  {advancedFiltersAreShown ? L("HideAdvancedFilters") : L("ShowAdvancedFilters")}
                </span>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={records}
              rowKey={(record) => record.payment.id}
              loading={loading}
              pagination={pagination}
              onChange={(p, _, s) =>
                handleTableChange(p, Array.isArray(s) ? s[0] : s)
              }
              scroll={{ x: "max-content" }}
              expandable={{
                
                expandedRowRender: (record) => (
                  <>
                    
                  </>
                ),
                rowExpandable: () => false,
              }}
            />
          </div>
        </div>
      </div>

      <CreateOrEditPaymentModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingPaymentId(undefined);
        }}
        onSaved={() => fetchData()}
        paymentId={editingPaymentId}
      />
      
      <ViewPaymentModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingPayment(undefined);
        }}
        data={viewingPayment}
      />
    </>
  );
};

export default PaymentsPage;
